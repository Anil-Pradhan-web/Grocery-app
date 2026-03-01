from django.urls import path
from .views import DeliveryDetailView, track_delivery

urlpatterns = [
    path('<int:pk>/', DeliveryDetailView.as_view(), name='delivery-detail'),
    path('track/<int:order_id>/', track_delivery, name='track-delivery'),
]
