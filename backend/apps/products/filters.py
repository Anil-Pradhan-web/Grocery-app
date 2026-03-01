from django_filters import rest_framework as filters
from .models import Product


class ProductFilter(filters.FilterSet):
    """Filter for products."""
    
    min_price = filters.NumberFilter(field_name='price', lookup_expr='gte')
    max_price = filters.NumberFilter(field_name='price', lookup_expr='lte')
    category = filters.CharFilter(field_name='category__slug')
    in_stock = filters.BooleanFilter(method='filter_in_stock')
    is_featured = filters.BooleanFilter(field_name='is_featured')
    
    class Meta:
        model = Product
        fields = ['category', 'unit', 'min_price', 'max_price', 'in_stock', 'is_featured']
    
    def filter_in_stock(self, queryset, name, value):
        if value:
            return queryset.filter(stock__gt=0)
        return queryset.filter(stock=0)
