from django.contrib import admin
from .models import DeliveryPartner, Delivery


@admin.register(DeliveryPartner)
class DeliveryPartnerAdmin(admin.ModelAdmin):
    """Admin configuration for DeliveryPartner model."""
    
    list_display = ('user', 'vehicle_type', 'vehicle_number', 'status', 'rating', 'total_deliveries')
    list_filter = ('status', 'vehicle_type', 'created_at')
    search_fields = ('user__email', 'user__first_name', 'user__last_name', 'vehicle_number', 'license_number')
    readonly_fields = ('created_at', 'updated_at')


@admin.register(Delivery)
class DeliveryAdmin(admin.ModelAdmin):
    """Admin configuration for Delivery model."""
    
    list_display = ('order', 'delivery_partner', 'status', 'pickup_time', 'delivery_time', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('order__order_number', 'delivery_partner__user__email')
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('Delivery Information', {
            'fields': ('order', 'delivery_partner', 'status')
        }),
        ('Timing', {
            'fields': ('pickup_time', 'delivery_time', 'estimated_delivery_time')
        }),
        ('Additional Details', {
            'fields': ('notes',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at')
        }),
    )
