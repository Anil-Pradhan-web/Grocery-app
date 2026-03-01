from django.urls import path
from .views import (
    OrderListView,
    OrderDetailView,
    create_order,
    cancel_order,
)

urlpatterns = [
    path('', OrderListView.as_view(), name='order-list'),
    path('<int:pk>/', OrderDetailView.as_view(), name='order-detail'),
    path('create/', create_order, name='create-order'),
    path('<int:pk>/cancel/', cancel_order, name='cancel-order'),
]
