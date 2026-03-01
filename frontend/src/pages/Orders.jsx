import { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, Clock, CheckCircle } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import { API_URL } from '../config';

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const { isAuthenticated } = useAuthStore();

    useEffect(() => {
        if (isAuthenticated) {
            fetchOrders();
        } else {
            setLoading(false);
        }
    }, [isAuthenticated]);

    const fetchOrders = async () => {
        try {
            const res = await axios.get(`${API_URL}/api/orders/`);
            setOrders(res.data.results || res.data); // Handle pagination if present
        } catch (error) {
            console.error('Failed to fetch orders', error);
        } finally {
            setLoading(false);
        }
    };

    if (!isAuthenticated) return (
        <div className="container text-center" style={{ padding: '4rem' }}>
            <h2>Please login to view orders</h2>
        </div>
    );

    if (loading) return <div className="container text-center" style={{ padding: '4rem' }}>Loading...</div>;

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <h1 className="section-title">My Orders</h1>

            {orders.length === 0 ? (
                <div className="text-center py-10">
                    <Package size={48} className="mx-auto text-secondary mb-4" />
                    <p>No orders found.</p>
                </div>
            ) : (
                <div className="orders-list">
                    {orders.map((order) => (
                        <div key={order.id} className="order-card">
                            <div className="order-header">
                                <div>
                                    <h3 className="order-number">Order #{order.order_number.slice(0, 8)}...</h3>
                                    <span className="order-date">{new Date(order.created_at).toLocaleDateString()}</span>
                                </div>
                                <div className="order-status-badge">
                                    {order.status}
                                </div>
                            </div>

                            <div className="order-items-preview">
                                {order.items && order.items.map(item => (
                                    <span key={item.id} className="preview-item">
                                        {item.quantity}x {item.product_name}
                                    </span>
                                ))}
                            </div>

                            <div className="order-footer">
                                <span className="order-total">Total: ₹{order.total}</span>
                                {/* <Link to={`/orders/${order.id}`} className="btn btn-outline btn-sm">Details</Link> */}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <style>{`
                .orders-list {
                    display: grid;
                    gap: 1.5rem;
                }
                .order-card {
                    background: white;
                    border: 1px solid var(--color-border);
                    border-radius: var(--radius-lg);
                    padding: 1.5rem;
                    box-shadow: var(--shadow-sm);
                }
                .order-header {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 1rem;
                }
                .order-number {
                    font-size: 1.125rem;
                    font-weight: 600;
                }
                .order-date {
                    font-size: 0.875rem;
                    color: var(--color-text-secondary);
                }
                .order-status-badge {
                    background: var(--color-primary-light);
                    color: var(--color-primary-dark);
                    padding: 0.25rem 0.75rem;
                    border-radius: var(--radius-full);
                    font-size: 0.875rem;
                    font-weight: 600;
                    text-transform: capitalize;
                }
                .order-items-preview {
                    margin-bottom: 1rem;
                    color: var(--color-text-secondary);
                    font-size: 0.875rem;
                }
                .preview-item {
                    display: inline-block;
                    margin-right: 0.5rem;
                }
                .preview-item:not(:last-child):after {
                    content: ",";
                }
                .order-footer {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-top: 1px solid var(--color-border);
                    padding-top: 1rem;
                }
                .order-total {
                    font-weight: 700;
                    font-size: 1.125rem;
                }
                .py-10 { padding-top: 2.5rem; padding-bottom: 2.5rem; }
                .mx-auto { margin-left: auto; margin-right: auto; }
                .mb-4 { margin-bottom: 1rem; }
            `}</style>
        </div>
    );
}
