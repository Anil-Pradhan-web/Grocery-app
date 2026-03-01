from rest_framework import serializers
from .models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    """Serializer for payments."""
    
    class Meta:
        model = Payment
        fields = ('id', 'order', 'payment_method', 'status', 'amount', 
                  'razorpay_order_id', 'razorpay_payment_id', 'created_at', 
                  'updated_at', 'completed_at')
        read_only_fields = ('id', 'created_at', 'updated_at')


class InitiatePaymentSerializer(serializers.Serializer):
    """Serializer for initiating payment."""
    
    order_id = serializers.IntegerField()
    payment_method = serializers.ChoiceField(choices=['razorpay', 'cod'])


class VerifyPaymentSerializer(serializers.Serializer):
    """Serializer for verifying Razorpay payment."""
    
    razorpay_order_id = serializers.CharField()
    razorpay_payment_id = serializers.CharField()
    razorpay_signature = serializers.CharField()
