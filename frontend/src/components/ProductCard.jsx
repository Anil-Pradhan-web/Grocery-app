import { Link } from 'react-router-dom';
import { Plus, Minus, ShoppingCart } from 'lucide-react';
import useCartStore from '../store/useCartStore';
import { toast } from 'react-hot-toast';

const ProductCard = ({ product }) => {
    const { addItem } = useCartStore();

    const handleAddToCart = (e) => {
        e.preventDefault(); // Prevent navigation if clicked on button inside Link (though we structure better)
        addItem(product);
        toast.success(`Added ${product.name} to cart`);
    };

    return (
        <div className="card product-card">
            <Link to={`/products/${product.slug}`} className="product-image-container">
                <img
                    src={product.image}
                    alt={product.name}
                    className="product-image"
                    onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/300x300?text=No+Image';
                    }}
                />
                {product.discount_percentage > 0 && (
                    <span className="badge-discount">{product.discount_percentage}% OFF</span>
                )}
            </Link>

            <div className="card-body">
                <div className="product-info">
                    <span className="product-category text-secondary">{product.category_name}</span>
                    <Link to={`/products/${product.slug}`}>
                        <h3 className="product-title">{product.name}</h3>
                    </Link>
                    <div className="product-price-container">
                        <span className="product-price">₹{product.final_price}</span>
                        {product.discount_percentage > 0 && (
                            <span className="product-original-price">₹{product.price}</span>
                        )}
                        <span className="product-unit">/ {product.unit}</span>
                    </div>
                </div>

                <button
                    className="btn btn-primary btn-sm w-full"
                    onClick={handleAddToCart}
                    disabled={!product.in_stock}
                >
                    <ShoppingCart size={16} />
                    {product.in_stock ? 'Add to Cart' : 'Out of Stock'}
                </button>
            </div>

            <style>{`
                .product-card {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                }
                .product-image-container {
                    position: relative;
                    padding-top: 75%; /* 4:3 Aspect Ratio */
                    overflow: hidden;
                    display: block;
                }
                .product-image {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    transition: transform 0.3s ease;
                }
                .product-card:hover .product-image {
                    transform: scale(1.05);
                }
                .badge-discount {
                    position: absolute;
                    top: 10px;
                    left: 10px;
                    background: var(--color-error);
                    color: white;
                    padding: 4px 8px;
                    border-radius: var(--radius-sm);
                    font-size: var(--font-size-xs);
                    font-weight: bold;
                }
                .product-title {
                    font-size: var(--font-size-lg);
                    margin: 0.5rem 0;
                    color: var(--color-text-primary);
                }
                .product-price-container {
                    display: flex;
                    align-items: baseline;
                    gap: 8px;
                    margin-bottom: 1rem;
                }
                .product-price {
                    font-weight: bold;
                    font-size: 1.25rem;
                    color: var(--color-primary);
                }
                .product-original-price {
                    text-decoration: line-through;
                    color: var(--color-text-tertiary);
                    font-size: 0.875rem;
                }
                .product-unit {
                    color: var(--color-text-secondary);
                    font-size: 0.875rem;
                }
                .w-full {
                    width: 100%;
                }
            `}</style>
        </div>
    );
};

export default ProductCard;
