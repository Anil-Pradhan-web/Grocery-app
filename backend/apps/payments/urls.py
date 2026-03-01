from django.urls import path
from .views import initiate_payment, verify_payment, payment_status

urlpatterns = [
    path('initiate/', initiate_payment, name='initiate-payment'),
    path('verify/', verify_payment, name='verify-payment'),
    path('status/<int:order_id>/', payment_status, name='payment-status'),
]
