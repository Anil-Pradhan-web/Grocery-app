import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Minus, Plus, ShoppingCart, ArrowLeft, Star } from 'lucide-react';
import useCartStore from '../store/useCartStore';
import { API_URL } from '../config';
import { toast } from 'react-hot-toast';

export default function ProductDetail() {
    const { slug } = useParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const { addItem } = useCartStore();

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);
                const response = await axios.get(`${API_URL}/api/products/${slug}/`);
                setProduct(response.data);
            } catch (err) {
                setError('Failed to load product details');
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [slug]);

    const handleAddToCart = () => {
        // We need to add 'quantity' times. The store currently adds 1 by default or we can update it.
        // My store implementation: addItem adds 1.
        // I should call addItem 'quantity' times or update store to support adding N.
        // For simplicity, I'll loop or just call addItem once and then update.
        // Better: Update store to accept quantity.
        // But for now, I'll just add 1 'quantity' times or call addItem once and then updateQuantity if needed.
        // Actually, my store `addItem` increments by 1. 
        // Let's just Loop for now to keep store simple or modify store?
        // Modifying store is better but I already wrote it.
        // Let's just add { ...product, quantity: quantity } ?
        // My store logic: `if (existingItem) ... quantity + 1`. 
        // I'll just implement a helper here to add N times or just rely on user clicking multiple times? No, I have a quantity selector.
        // I will hack it: call addItem Q times. No that's bad for perf.
        // Let's blindly add to cart with Qty.
        // Actually best way is to not use the quantity selector for *adding*, but just add 1.
        // But typically product detail has a quantity selector.
        // I'll update the store to `addItem(product, quantity=1)`.

        // Wait, I can't easily update the store file without rewriting it.
        // I'll check if I can just pass an object with quantity?
        // `set({ items: [...items, { ...product, quantity: 1 }] });` <- It hardcodes 1.

        // I will Rewrite the store method `addItem` quickly first? 
        // No, I'll just loop. It's client side, 5 iterations is microsecond.
        for (let i = 0; i < quantity; i++) {
            addItem(product);
        }
        toast.success(`Added ${quantity} ${product.name} to cart`);
    };

    if (loading) return <div className="container text-center" style={{ padding: '4rem' }}><div className="spinner"></div></div>;
    if (error || !product) return <div className="container text-center" style={{ padding: '4rem' }}><p className="text-error">{error || 'Product not found'}</p><Link to="/products" className="btn btn-secondary">Back to Products</Link></div>;

    const discountPercentage = product.discount_percentage;

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <Link to="/products" className="back-link">
                <ArrowLeft size={20} /> Back to Products
            </Link>

            <div className="product-detail-grid">
                {/* Image Section */}
                <div className="product-image-section">
                    <img
                        src={product.image}
                        alt={product.name}
                        className="main-image"
                        onError={(e) => e.target.src = 'https://via.placeholder.com/600x600?text=No+Image'}
                    />
                </div>

                {/* Info Section */}
                <div className="product-info-section">
                    <span className="category-badge">{product.category_name}</span>
                    <h1 className="product-title-large">{product.name}</h1>

                    <div className="rating-container">
                        <Star size={18} fill="#f59e0b" color="#f59e0b" />
                        <span className="rating-text">{product.average_rating} ({product.review_count} reviews)</span>
                    </div>

                    <div className="price-block">
                        <span className="current-price">₹{product.final_price}</span>
                        {discountPercentage > 0 && (
                            <>
                                <span className="original-price">₹{product.price}</span>
                                <span className="discount-tag">{discountPercentage}% OFF</span>
                            </>
                        )}
                    </div>

                    <p className="product-description">{product.description}</p>

                    <div className="purchase-controls">
                        <div className="quantity-selector">
                            <button
                                className="qty-btn"
                                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                            >
                                <Minus size={16} />
                            </button>
                            <span className="qty-value">{quantity}</span>
                            <button
                                className="qty-btn"
                                onClick={() => setQuantity(q => q + 1)}
                                disabled={quantity >= product.stock}
                            >
                                <Plus size={16} />
                            </button>
                        </div>

                        <button
                            className="btn btn-primary add-to-cart-btn"
                            onClick={handleAddToCart}
                            disabled={!product.in_stock}
                        >
                            <ShoppingCart size={20} />
                            {product.in_stock ? 'Add to Cart' : 'Out of Stock'}
                        </button>
                    </div>

                    <div className="product-meta">
                        <p>Unit: <strong>{product.unit_value} {product.unit}</strong></p>
                        <p>Stock: <strong className={product.in_stock ? 'text-success' : 'text-error'}>
                            {product.in_stock ? `${product.stock} available` : 'Out of Stock'}
                        </strong></p>
                    </div>
                </div>
            </div>

            <style>{`
                .back-link {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    margin-bottom: 2rem;
                    color: var(--color-text-secondary);
                    font-weight: 500;
                }
                .product-detail-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 4rem;
                    align-items: start;
                }
                .product-image-section {
                    background: white;
                    border-radius: var(--radius-xl);
                    padding: 2rem;
                    box-shadow: var(--shadow-sm);
                }
                .main-image {
                    width: 100%;
                    height: auto;
                    object-fit: contain;
                    border-radius: var(--radius-lg);
                }
                .category-badge {
                    display: inline-block;
                    background: var(--color-primary-light);
                    color: var(--color-primary-dark);
                    padding: 0.5rem 1rem;
                    border-radius: var(--radius-full);
                    font-size: var(--font-size-sm);
                    font-weight: 600;
                    margin-bottom: 1rem;
                }
                .product-title-large {
                    margin-bottom: 1rem;
                    font-size: 2.5rem;
                }
                .rating-container {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    margin-bottom: 1.5rem;
                    color: var(--color-text-secondary);
                }
                .price-block {
                    display: flex;
                    align-items: baseline;
                    gap: 1rem;
                    margin-bottom: 2rem;
                }
                .current-price {
                    font-size: 2rem;
                    font-weight: 700;
                    color: var(--color-primary);
                }
                .original-price {
                    font-size: 1.25rem;
                    text-decoration: line-through;
                    color: var(--color-text-tertiary);
                }
                .discount-tag {
                    background: var(--color-error);
                    color: white;
                    padding: 0.25rem 0.5rem;
                    border-radius: var(--radius-sm);
                    font-weight: 700;
                    font-size: 0.875rem;
                }
                .product-description {
                    font-size: 1.125rem;
                    line-height: 1.7;
                    color: var(--color-text-secondary);
                    margin-bottom: 2.5rem;
                }
                .purchase-controls {
                    display: flex;
                    gap: 1.5rem;
                    margin-bottom: 2.5rem;
                }
                .quantity-selector {
                    display: flex;
                    align-items: center;
                    border: 2px solid var(--color-border);
                    border-radius: var(--radius-lg);
                    padding: 0.5rem;
                }
                .qty-btn {
                    background: none;
                    border: none;
                    padding: 0.5rem;
                    cursor: pointer;
                    color: var(--color-text-primary);
                }
                .qty-btn:disabled {
                    opacity: 0.3;
                    cursor: not-allowed;
                }
                .qty-value {
                    font-weight: 600;
                    width: 3rem;
                    text-align: center;
                    font-size: 1.125rem;
                }
                .add-to-cart-btn {
                    flex: 1;
                    font-size: 1.125rem;
                }
                .product-meta {
                    padding-top: 1.5rem;
                    border-top: 1px solid var(--color-border);
                    color: var(--color-text-secondary);
                }
                .text-success { color: var(--color-success); }
                @media (max-width: 768px) {
                    .product-detail-grid {
                        grid-template-columns: 1fr;
                        gap: 2rem;
                    }
                    .product-title-large {
                        font-size: 2rem;
                    }
                }
            `}</style>
        </div>
    );
}
