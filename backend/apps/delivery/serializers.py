from rest_framework import serializers
from .models import DeliveryPartner, Delivery


class DeliveryPartnerSerializer(serializers.ModelSerializer):
    """Serializer for delivery partners."""
    
    partner_name = serializers.CharField(source='user.full_name', read_only=True)
    partner_phone = serializers.CharField(source='user.phone_number', read_only=True)
    
    class Meta:
        model = DeliveryPartner
        fields = ('id', 'partner_name', 'partner_phone', 'vehicle_type', 
                  'vehicle_number', 'status', 'current_location_lat', 
                  'current_location_lng', 'rating', 'total_deliveries')
        read_only_fields = ('id', 'rating', 'total_deliveries')


class DeliverySerializer(serializers.ModelSerializer):
    """Serializer for deliveries."""
    
    delivery_partner_details = DeliveryPartnerSerializer(source='delivery_partner', read_only=True)
    order_number = serializers.UUIDField(source='order.order_number', read_only=True)
    
    class Meta:
        model = Delivery
        fields = ('id', 'order', 'order_number', 'delivery_partner', 
                  'delivery_partner_details', 'status', 'pickup_time', 
                  'delivery_time', 'estimated_delivery_time', 'notes', 
                  'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')
