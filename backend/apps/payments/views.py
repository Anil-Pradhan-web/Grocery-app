from rest_framework import status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.utils import timezone
from apps.orders.models import Order
from .models import Payment
from .serializers import PaymentSerializer, InitiatePaymentSerializer, VerifyPaymentSerializer
from .razorpay_client import RazorpayClient


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def initiate_payment(request):
    """Initiate payment for an order."""
    serializer = InitiatePaymentSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    
    order_id = serializer.validated_data['order_id']
    payment_method = serializer.validated_data['payment_method']
    
    order = get_object_or_404(Order, id=order_id, user=request.user)
    
    # Check if payment already exists
    if hasattr(order, 'payment'):
        return Response(
            {'error': 'Payment already initiated for this order.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Create payment record
    payment = Payment.objects.create(
        order=order,
        payment_method=payment_method,
        amount=order.total
    )
    
    response_data = PaymentSerializer(payment).data
    
    # If Razorpay, create order
    if payment_method == 'razorpay':
        try:
            razorpay_client = RazorpayClient()
            razorpay_order = razorpay_client.create_order(
                amount=float(order.total),
                receipt=str(order.order_number)
            )
            
            payment.razorpay_order_id = razorpay_order['id']
            payment.save()
            
            response_data['razorpay_order_id'] = razorpay_order['id']
            response_data['razorpay_key_id'] = razorpay_client.client.auth[0]
            
        except Exception as e:
            payment.status = 'failed'
            payment.save()
            return Response(
                {'error': f'Failed to create Razorpay order: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    # If COD, mark as completed
    elif payment_method == 'cod':
        payment.status = 'completed'
        payment.completed_at = timezone.now()
        payment.save()
        
        order.payment_status = 'completed'
        order.status = 'confirmed'
        order.confirmed_at = timezone.now()
        order.save()
    
    return Response(response_data, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def verify_payment(request):
    """Verify Razorpay payment."""
    serializer = VerifyPaymentSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    
    razorpay_order_id = serializer.validated_data['razorpay_order_id']
    razorpay_payment_id = serializer.validated_data['razorpay_payment_id']
    razorpay_signature = serializer.validated_data['razorpay_signature']
    
    # Get payment
    payment = get_object_or_404(Payment, razorpay_order_id=razorpay_order_id)
    
    # Verify signature
    razorpay_client = RazorpayClient()
    is_valid = razorpay_client.verify_payment_signature(
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
    )
    
    if is_valid:
        payment.razorpay_payment_id = razorpay_payment_id
        payment.razorpay_signature = razorpay_signature
        payment.status = 'completed'
        payment.completed_at = timezone.now()
        payment.save()
        
        # Update order
        order = payment.order
        order.payment_status = 'completed'
        order.status = 'confirmed'
        order.confirmed_at = timezone.now()
        order.save()
        
        return Response(
            {'message': 'Payment verified successfully.'},
            status=status.HTTP_200_OK
        )
    else:
        payment.status = 'failed'
        payment.save()
        
        order = payment.order
        order.payment_status = 'failed'
        order.save()
        
        return Response(
            {'error': 'Payment verification failed.'},
            status=status.HTTP_400_BAD_REQUEST
        )


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def payment_status(request, order_id):
    """Get payment status for an order."""
    order = get_object_or_404(Order, id=order_id, user=request.user)
    
    if not hasattr(order, 'payment'):
        return Response(
            {'error': 'No payment found for this order.'},
            status=status.HTTP_404_NOT_FOUND
        )
    
    return Response(PaymentSerializer(order.payment).data, status=status.HTTP_200_OK)
