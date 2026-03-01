import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ArrowLeft, ShoppingBag } from 'lucide-react';
import useCartStore from '../store/useCartStore';

export default function Cart() {
    const { items, removeItem, updateQuantity, cartTotal, clearCart } = useCartStore();

    if (items.length === 0) {
        return (
            <div className="container" style={{ padding: '6rem 0', textAlign: 'center' }}>
                <div className="empty-cart-state animate-fade-in">
                    <div className="icon-wrapper">
                        <ShoppingBag size={64} className="text-tertiary" />
                    </div>
                    <h2 className="mb-2">Your cart is empty</h2>
                    <p className="text-secondary mb-8">Looks like you haven't added anything to your cart yet.</p>
                    <Link to="/products" className="btn btn-primary btn-lg">
                        Start Shopping
                        <ArrowRight size={20} />
                    </Link>
                </div>
                <style>{`
                    .empty-cart-state {
                        max-width: 400px;
                        margin: 0 auto;
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                    }
                    .icon-wrapper {
                        background: var(--color-surface);
                        padding: 2rem;
                        border-radius: 50%;
                        margin-bottom: 2rem;
                        color: var(--color-text-tertiary);
                    }
                    .mb-2 { margin-bottom: 0.5rem; }
                    .mb-8 { margin-bottom: 2rem; }
                `}</style>
            </div>
        );
    }

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <h1 className="section-title">Shopping Cart</h1>

            <div className="cart-grid">
                {/* Cart Items List */}
                <div className="cart-items">
                    {items.map((item) => (
                        <div key={item.id} className="cart-item">
                            <img
                                src={item.image}
                                alt={item.name}
                                className="cart-item-image"
                                onError={(e) => e.target.src = 'https://via.placeholder.com/100?text=No+Image'}
                            />

                            <div className="cart-item-details">
                                <Link to={`/products/${item.slug}`} className="cart-item-title">
                                    {item.name}
                                </Link>
                                <span className="cart-item-unit">{item.unit_value} {item.unit}</span>
                                <div className="cart-item-price">₹{item.final_price}</div>
                            </div>

                            <div className="cart-item-actions">
                                <div className="quantity-controls">
                                    <button
                                        className="qty-btn-sm"
                                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                    >
                                        <Minus size={14} />
                                    </button>
                                    <span className="qty-val-sm">{item.quantity}</span>
                                    <button
                                        className="qty-btn-sm"
                                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                        disabled={item.quantity >= item.stock}
                                    >
                                        <Plus size={14} />
                                    </button>
                                </div>
                                <button
                                    className="remove-btn"
                                    onClick={() => removeItem(item.id)}
                                    title="Remove item"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>

                            <div className="cart-item-total">
                                ₹{(Number(item.final_price) * item.quantity).toFixed(2)}
                            </div>
                        </div>
                    ))}

                    <button className="btn btn-outline text-error btn-sm" onClick={clearCart} style={{ marginTop: '1rem' }}>
                        Clear Cart
                    </button>
                </div>

                {/* Order Summary */}
                <div className="cart-summary">
                    <div className="summary-card">
                        <h2 className="summary-title">Order Summary</h2>

                        <div className="summary-row">
                            <span>Subtotal</span>
                            <span>₹{cartTotal().toFixed(2)}</span>
                        </div>
                        <div className="summary-row">
                            <span>Delivery Fee</span>
                            <span className="text-success">Free</span>
                        </div>
                        <div className="summary-divider"></div>
                        <div className="summary-row total-row">
                            <span>Total</span>
                            <span>₹{cartTotal().toFixed(2)}</span>
                        </div>

                        <Link to="/checkout" className="btn btn-primary w-full btn-lg checkout-btn">
                            Proceed to Checkout
                            <ArrowRight size={20} />
                        </Link>

                        <Link to="/products" className="continue-link">
                            <ArrowLeft size={16} /> Continue Shopping
                        </Link>
                    </div>
                </div>
            </div>

            <style>{`
                .cart-grid {
                    display: grid;
                    grid-template-columns: 2fr 1fr;
                    gap: 2rem;
                    align-items: start;
                }
                .cart-items {
                    background: white;
                    border-radius: var(--radius-lg);
                    box-shadow: var(--shadow-sm);
                    padding: 1.5rem;
                }
                .cart-item {
                    display: grid;
                    grid-template-columns: auto 2fr auto auto;
                    gap: 1.5rem;
                    align-items: center;
                    padding: 1.5rem 0;
                    border-bottom: 1px solid var(--color-border);
                }
                .cart-item:last-child {
                    border-bottom: none;
                }
                .cart-item-image {
                    width: 80px;
                    height: 80px;
                    object-fit: cover;
                    border-radius: var(--radius-md);
                    background: var(--color-surface);
                }
                .cart-item-details {
                    display: flex;
                    flex-direction: column;
                }
                .cart-item-title {
                    font-weight: 600;
                    color: var(--color-text-primary);
                    margin-bottom: 0.25rem;
                }
                .cart-item-unit {
                    font-size: 0.875rem;
                    color: var(--color-text-tertiary);
                }
                .cart-item-price {
                    font-weight: 600;
                    color: var(--color-primary);
                }
                .cart-item-actions {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }
                .quantity-controls {
                    display: flex;
                    align-items: center;
                    border: 1px solid var(--color-border);
                    border-radius: var(--radius-md);
                    padding: 0.25rem;
                }
                .qty-btn-sm {
                    background: none;
                    border: none;
                    padding: 0.25rem 0.5rem;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                }
                .qty-val-sm {
                    width: 2rem;
                    text-align: center;
                    font-size: 0.875rem;
                    font-weight: 600;
                }
                .remove-btn {
                    background: none;
                    border: none;
                    color: var(--color-text-tertiary);
                    cursor: pointer;
                    padding: 0.5rem;
                }
                .remove-btn:hover {
                    color: var(--color-error);
                }
                .cart-item-total {
                    font-weight: 700;
                    font-size: 1.125rem;
                }
                
                .summary-card {
                    background: white;
                    padding: 2rem;
                    border-radius: var(--radius-lg);
                    box-shadow: var(--shadow-sm);
                    position: sticky;
                    top: 2rem;
                }
                .summary-title {
                    font-size: 1.5rem;
                    margin-bottom: 1.5rem;
                }
                .summary-row {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 1rem;
                    color: var(--color-text-secondary);
                }
                .summary-divider {
                    height: 1px;
                    background: var(--color-border);
                    margin: 1rem 0;
                }
                .total-row {
                    font-weight: 700;
                    color: var(--color-text-primary);
                    font-size: 1.25rem;
                }
                .checkout-btn {
                    margin-top: 1.5rem;
                }
                .continue-link {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                    margin-top: 1rem;
                    color: var(--color-text-secondary);
                    font-size: 0.875rem;
                }
                .text-error { color: var(--color-error); }
                .text-success { color: var(--color-success); }
                .w-full { width: 100%; }

                @media (max-width: 768px) {
                    .cart-grid {
                        grid-template-columns: 1fr;
                    }
                    .cart-item {
                        grid-template-columns: auto 1fr;
                        grid-template-areas: 
                            "image details"
                            "actions total";
                        gap: 1rem;
                    }
                    .cart-item-image { grid-area: image; }
                    .cart-item-details { grid-area: details; }
                    .cart-item-actions { grid-area: actions; }
                    .cart-item-total { grid-area: total; text-align: right; }
                    .summary-card { position: static; }
                }
            `}</style>
        </div>
    );
}
