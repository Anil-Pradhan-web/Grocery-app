from rest_framework import generics, status, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import Cart, CartItem
from apps.products.models import Product
from .serializers import (
    CartSerializer,
    CartItemSerializer,
    AddToCartSerializer,
    UpdateCartItemSerializer
)


class CartView(generics.RetrieveAPIView):
    """API endpoint for viewing cart."""
    
    serializer_class = CartSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_object(self):
        cart, created = Cart.objects.get_or_create(user=self.request.user)
        return cart


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def add_to_cart(request):
    """Add item to cart."""
    serializer = AddToCartSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    
    product_id = serializer.validated_data['product_id']
    quantity = serializer.validated_data['quantity']
    
    product = get_object_or_404(Product, id=product_id, is_active=True)
    cart, created = Cart.objects.get_or_create(user=request.user)
    
    # Check if product already in cart
    cart_item, created = CartItem.objects.get_or_create(
        cart=cart,
        product=product,
        defaults={'quantity': quantity}
    )
    
    if not created:
        # Update quantity if item already exists
        cart_item.quantity += quantity
        cart_item.save()
    
    # Check stock availability
    if cart_item.quantity > product.stock:
        return Response(
            {'error': f'Only {product.stock} items available in stock.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    return Response(
        CartItemSerializer(cart_item).data,
        status=status.HTTP_200_OK
    )


@api_view(['PUT'])
@permission_classes([permissions.IsAuthenticated])
def update_cart_item(request, pk):
    """Update cart item quantity."""
    serializer = UpdateCartItemSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    
    cart = get_object_or_404(Cart, user=request.user)
    cart_item = get_object_or_404(CartItem, id=pk, cart=cart)
    
    quantity = serializer.validated_data['quantity']
    
    # Check stock availability
    if quantity > cart_item.product.stock:
        return Response(
            {'error': f'Only {cart_item.product.stock} items available in stock.'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    cart_item.quantity = quantity
    cart_item.save()
    
    return Response(
        CartItemSerializer(cart_item).data,
        status=status.HTTP_200_OK
    )


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def remove_from_cart(request, pk):
    """Remove item from cart."""
    cart = get_object_or_404(Cart, user=request.user)
    cart_item = get_object_or_404(CartItem, id=pk, cart=cart)
    cart_item.delete()
    
    return Response(
        {'message': 'Item removed from cart.'},
        status=status.HTTP_200_OK
    )


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def clear_cart(request):
    """Clear all items from cart."""
    cart = get_object_or_404(Cart, user=request.user)
    cart.items.all().delete()
    
    return Response(
        {'message': 'Cart cleared.'},
        status=status.HTTP_200_OK
    )
