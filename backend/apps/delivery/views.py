from rest_framework import generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import Delivery
from apps.orders.models import Order
from .serializers import DeliverySerializer


class DeliveryDetailView(generics.RetrieveAPIView):
    """API endpoint for delivery details."""
    
    serializer_class = DeliverySerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Delivery.objects.filter(order__user=self.request.user)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def track_delivery(request, order_id):
    """Track delivery for an order."""
    order = get_object_or_404(Order, id=order_id, user=request.user)
    
    if not hasattr(order, 'delivery'):
        return Response(
            {'error': 'No delivery found for this order.'},
            status=404
        )
    
    return Response(DeliverySerializer(order.delivery).data)
