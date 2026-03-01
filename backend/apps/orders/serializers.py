from rest_framework import serializers
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    """Serializer for order items."""
    
    class Meta:
        model = OrderItem
        fields = ('id', 'product_name', 'product_image', 'quantity', 'unit_price', 
                  'total_price', 'created_at')
        read_only_fields = ('id', 'created_at')


class OrderSerializer(serializers.ModelSerializer):
    """Serializer for orders."""
    
    items = OrderItemSerializer(many=True, read_only=True)
    order_number = serializers.UUIDField(read_only=True)
    
    class Meta:
        model = Order
        fields = ('id', 'order_number', 'user', 'status', 'payment_status', 
                  'delivery_address', 'subtotal', 'delivery_fee', 'tax', 'total',
                  'notes', 'items', 'created_at', 'updated_at', 'confirmed_at', 
                  'delivered_at')
        read_only_fields = ('id', 'order_number', 'user', 'created_at', 'updated_at')


class CreateOrderSerializer(serializers.Serializer):
    """Serializer for creating an order."""
    
    address_id = serializers.IntegerField()
    notes = serializers.CharField(required=False, allow_blank=True)
    
    def validate_address_id(self, value):
        from apps.users.models import Address
        user = self.context['request'].user
        try:
            Address.objects.get(id=value, user=user)
        except Address.DoesNotExist:
            raise serializers.ValidationError("Address not found.")
        return value
