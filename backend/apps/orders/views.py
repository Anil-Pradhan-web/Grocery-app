from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.db import transaction
from decimal import Decimal
from .models import Order, OrderItem
from apps.cart.models import Cart
from apps.users.models import Address
from .serializers import OrderSerializer, CreateOrderSerializer


class OrderListView(generics.ListAPIView):
    """API endpoint for listing user orders."""
    
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related('items')


class OrderDetailView(generics.RetrieveAPIView):
    """API endpoint for order details."""
    
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related('items')


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def create_order(request):
    """Create an order from cart."""
    serializer = CreateOrderSerializer(data=request.data, context={'request': request})
    serializer.is_valid(raise_exception=True)
    
    user = request.user
    address_id = serializer.validated_data['address_id']
    notes = serializer.validated_data.get('notes', '')
    
    # Get cart
    try:
        cart = Cart.objects.get(user=user)
    except Cart.DoesNotExist:
        return Response(
            {'error': 'Cart is empty.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    if not cart.items.exists():
        return Response(
            {'error': 'Cart is empty.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Get address
    address = get_object_or_404(Address, id=address_id, user=user)
    
    # Create order
    with transaction.atomic():
        # Calculate totals
        subtotal = cart.subtotal
        delivery_fee = Decimal('50')  # Fixed delivery fee for now
        tax = subtotal * Decimal('0.05')  # 5% tax
        total = subtotal + delivery_fee + tax
        
        # Format address
        delivery_address = f"{address.street_address}, {address.apartment}\n{address.city}, {address.state} - {address.pincode}"
        if address.landmark:
            delivery_address += f"\nLandmark: {address.landmark}"
        
        # Create order
        order = Order.objects.create(
            user=user,
            delivery_address=delivery_address,
            subtotal=subtotal,
            delivery_fee=delivery_fee,
            tax=tax,
            total=total,
            notes=notes
        )
        
        # Create order items from cart
        for cart_item in cart.items.all():
            OrderItem.objects.create(
                order=order,
                product_name=cart_item.product.name,
                product_image=cart_item.product.image.url if cart_item.product.image else '',
                quantity=cart_item.quantity,
                unit_price=cart_item.unit_price,
                total_price=cart_item.total_price
            )
            
            # Update product stock
            product = cart_item.product
            product.stock -= cart_item.quantity
            product.save()
        
        # Clear cart
        cart.items.all().delete()
    
    return Response(
        OrderSerializer(order).data,
        status=status.HTTP_201_CREATED
    )


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def cancel_order(request, pk):
    """Cancel an order."""
    order = get_object_or_404(Order, id=pk, user=request.user)
    
    if order.status in ['delivered', 'cancelled']:
        return Response(
            {'error': 'Cannot cancel this order.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    order.status = 'cancelled'
    order.save()
    
    return Response(
        {'message': 'Order cancelled successfully.'},
        status=status.HTTP_200_OK
    )
