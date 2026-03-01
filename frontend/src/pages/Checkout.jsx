import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, CheckCircle, CreditCard, Banknote } from 'lucide-react';
import useCartStore from '../store/useCartStore';
import useAuthStore from '../store/useAuthStore';
import { API_URL } from '../config';
import axios from 'axios';
import { toast } from 'react-hot-toast';

function loadScript(src) {
    return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = () => {
            resolve(true);
        };
        script.onerror = () => {
            resolve(false);
        };
        document.body.appendChild(script);
    });
}

export default function Checkout() {
    const navigate = useNavigate();
    const { items, cartTotal, clearCart } = useCartStore();
    const { isAuthenticated, user } = useAuthStore();

    // Address State
    const [addresses, setAddresses] = useState([]);
    const [selectedAddressId, setSelectedAddressId] = useState(null);
    const [isAddingAddress, setIsAddingAddress] = useState(false);

    // Payment State
    const [paymentMethod, setPaymentMethod] = useState('razorpay');

    // New Address Form
    const [newAddress, setNewAddress] = useState({
        address_type: 'home',
        street_address: '',
        city: '',
        state: '',
        pincode: '',
    });

    const [loading, setLoading] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState(false);
    const [placedOrderId, setPlacedOrderId] = useState(null);

    useEffect(() => {
        if (!isAuthenticated) {
            toast.error('Please login to checkout');
            navigate('/login');
        } else if (items.length === 0 && !orderSuccess) {
            navigate('/cart');
        } else {
            fetchAddresses();
        }
    }, [isAuthenticated, items]);

    const fetchAddresses = async () => {
        try {
            const res = await axios.get(`${API_URL}/api/users/addresses/`);
            // Handle paginated response
            const addressesData = res.data.results || res.data;

            // Ensure it's an array
            if (Array.isArray(addressesData)) {
                setAddresses(addressesData);
                if (addressesData.length > 0) {
                    // Select default or first
                    const def = addressesData.find(a => a.is_default);
                    setSelectedAddressId(def ? def.id : addressesData[0].id);
                }
            } else {
                setAddresses([]);
            }
        } catch (error) {
            console.error(error);
            setAddresses([]);
        }
    };

    const handleAddAddress = async (e) => {
        e.preventDefault();
        try {
            console.log('Sending address data:', newAddress);
            const res = await axios.post(`${API_URL}/api/users/addresses/`, newAddress);
            setAddresses([...addresses, res.data]);
            setSelectedAddressId(res.data.id);
            setIsAddingAddress(false);
            toast.success('Address added');
        } catch (error) {
            console.error('Address add error:', error.response?.data);
            const errorMsg = error.response?.data?.detail ||
                JSON.stringify(error.response?.data) ||
                'Failed to add address';
            toast.error(errorMsg);
        }
    };

    const displayRazorpay = async (paymentData, orderId) => {
        const res = await loadScript('https://checkout.razorpay.com/v1/checkout.js');

        if (!res) {
            toast.error('Razorpay SDK failed to load. Are you online?');
            return;
        }

        const options = {
            key: paymentData.razorpay_key_id,
            amount: paymentData.amount * 100, // Amount is in currency subunits
            currency: 'INR',
            name: 'Grocery App',
            description: 'Order Payment',
            order_id: paymentData.razorpay_order_id,
            handler: async function (response) {
                // Verify Payment
                try {
                    setLoading(true);
                    const verifyRes = await axios.post(`${API_URL}/api/payments/verify/`, {
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature,
                    });

                    if (verifyRes.status === 200) {
                        setPlacedOrderId(orderId);
                        setOrderSuccess(true);
                        clearCart();
                        toast.success('Payment successful! Order placed.');
                    }
                } catch (error) {
                    console.error('Payment verification failed', error);
                    toast.error('Payment verification failed');
                } finally {
                    setLoading(false);
                }
            },
            prefill: {
                name: user?.first_name ? `${user.first_name} ${user.last_name}` : '',
                email: user?.email || '',
                contact: user?.phone_number || '',
            },
            theme: {
                color: '#10b981',
            },
        };

        const paymentObject = new window.Razorpay(options);
        paymentObject.open();
    };

    const handlePlaceOrder = async () => {
        if (!selectedAddressId) {
            return toast.error('Please select a delivery address');
        }

        setLoading(true);
        try {
            // Step 1: Sync Cart
            try {
                await axios.delete(`${API_URL}/api/cart/clear/`);
            } catch (err) {
                // Ignore
            }

            for (const item of items) {
                try {
                    await axios.post(`${API_URL}/api/cart/add/`, {
                        product_id: item.id,
                        quantity: item.quantity
                    });
                } catch (err) {
                    // Ignore
                }
            }

            // Step 2: Create Order
            const orderRes = await axios.post(`${API_URL}/api/orders/create/`, {
                address_id: selectedAddressId,
                notes: ''
            });

            const order = orderRes.data;
            // The response might be standard DRF serializer. 
            // If backend `CreateOrderView` returns `OrderSerializer` data:
            // internal id is `id`, order number is `order_number`?
            // Let's assume standard serializer fields: id, order_number, etc.
            const orderId = order.id;
            const orderNumber = order.order_number;

            // Step 3: Initiate Payment
            const paymentRes = await axios.post(`${API_URL}/api/payments/initiate/`, {
                order_id: orderId,
                payment_method: paymentMethod
            });

            if (paymentMethod === 'cod') {
                setPlacedOrderId(orderNumber);
                setOrderSuccess(true);
                clearCart();
                toast.success('Order placed successfully!');
                setLoading(false);
            } else if (paymentMethod === 'razorpay') {
                await displayRazorpay(paymentRes.data, orderNumber);
                setLoading(false);
            }

        } catch (error) {
            console.error(error);
            toast.error('Failed to place order. ' + (error.response?.data?.detail || error.response?.data?.error || ''));
            setLoading(false);
        }
    };

    if (orderSuccess) {
        return (
            <div className="container text-center" style={{ padding: '6rem 0' }}>
                <div className="success-icon">
                    <CheckCircle size={64} className="text-success" />
                </div>
                <h1 className="mb-4">Order Placed Successfully!</h1>
                <p className="text-secondary mb-8">
                    Your order #{placedOrderId} has been confirmed and will be delivered soon.
                </p>
                <button onClick={() => navigate('/orders')} className="btn btn-primary">
                    View My Orders
                </button>
                <style>{`
                    .success-icon {
                        display: flex; justify-content: center; margin-bottom: 2rem;
                    }
                    .text-success { color: var(--color-success); }
                    .mb-4 { margin-bottom: 1rem; }
                    .mb-8 { margin-bottom: 2rem; }
                `}</style>
            </div>
        );
    }

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <h1 className="section-title">Checkout</h1>

            <div className="checkout-grid">
                <div className="checkout-left">
                    {/* Address Section */}
                    <div className="checkout-section">
                        <h2 className="section-subtitle">1. Delivery Address</h2>

                        {addresses.length === 0 && !isAddingAddress && (
                            <div className="no-address">
                                <p>You have no saved addresses.</p>
                                <button className="btn btn-outline" onClick={() => setIsAddingAddress(true)}>
                                    + Add New Address
                                </button>
                            </div>
                        )}

                        <div className="address-list">
                            {addresses.map((addr) => (
                                <div
                                    key={addr.id}
                                    className={`address-card ${selectedAddressId === addr.id ? 'selected' : ''}`}
                                    onClick={() => setSelectedAddressId(addr.id)}
                                >
                                    <h3 className="address-title">{addr.address_type || 'Address'}</h3>
                                    <p>{addr.street_address}</p>
                                    {addr.apartment && <p>{addr.apartment}</p>}
                                    <p>{addr.city}, {addr.state} - {addr.pincode}</p>
                                </div>
                            ))}
                        </div>

                        {addresses.length > 0 && !isAddingAddress && (
                            <button className="btn btn-outline btn-sm mt-4" onClick={() => setIsAddingAddress(true)}>
                                + Add Another Address
                            </button>
                        )}

                        {isAddingAddress && (
                            <form onSubmit={handleAddAddress} className="add-address-form">
                                <h3 className="form-title">New Address</h3>
                                <div className="grid grid-cols-2 gap-sm">
                                    <input placeholder="Address Type (e.g. home, work)" value={newAddress.address_type} onChange={e => setNewAddress({ ...newAddress, address_type: e.target.value })} className="form-input" required />
                                    <input placeholder="Pincode" value={newAddress.pincode} onChange={e => setNewAddress({ ...newAddress, pincode: e.target.value })} className="form-input" required />
                                </div>
                                <input placeholder="Street Address" value={newAddress.street_address} onChange={e => setNewAddress({ ...newAddress, street_address: e.target.value })} className="form-input" required />
                                <div className="grid grid-cols-2 gap-sm">
                                    <input placeholder="City" value={newAddress.city} onChange={e => setNewAddress({ ...newAddress, city: e.target.value })} className="form-input" required />
                                    <input placeholder="State" value={newAddress.state} onChange={e => setNewAddress({ ...newAddress, state: e.target.value })} className="form-input" required />
                                </div>
                                <div className="form-actions">
                                    <button type="button" onClick={() => setIsAddingAddress(false)} className="btn btn-outline">Cancel</button>
                                    <button type="submit" className="btn btn-primary">Save Address</button>
                                </div>
                            </form>
                        )}
                    </div>

                    {/* Payment Section */}
                    <div className="checkout-section">
                        <h2 className="section-subtitle">2. Payment Method</h2>
                        <div className="payment-options">
                            <div
                                className={`payment-option ${paymentMethod === 'razorpay' ? 'selected' : ''}`}
                                onClick={() => setPaymentMethod('razorpay')}
                            >
                                <CreditCard size={24} />
                                <span>Pay Online (Razorpay)</span>
                            </div>
                            <div
                                className={`payment-option ${paymentMethod === 'cod' ? 'selected' : ''}`}
                                onClick={() => setPaymentMethod('cod')}
                            >
                                <Banknote size={24} />
                                <span>Cash on Delivery</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="checkout-right">
                    <div className="summary-card">
                        <h2 className="summary-title">Order Summary</h2>
                        <div className="summary-items">
                            {items.map(item => (
                                <div key={item.id} className="summary-item">
                                    <span>{item.quantity}x {item.name}</span>
                                    <span>₹{(Number(item.final_price) * item.quantity).toFixed(2)}</span>
                                </div>
                            ))}
                        </div>
                        <div className="summary-divider"></div>
                        <div className="summary-row total-row">
                            <span>Total Amount</span>
                            <span>₹{cartTotal().toFixed(2)}</span>
                        </div>

                        <button
                            className="btn btn-primary w-full btn-lg mt-4"
                            onClick={handlePlaceOrder}
                            disabled={loading}
                        >
                            {loading ? 'Processing...' : 'Place Order'}
                        </button>
                    </div>
                </div>
            </div>

            <style>{`
                .checkout-grid {
                    display: grid;
                    grid-template-columns: 2fr 1fr;
                    gap: 2rem;
                }
                .checkout-section {
                    background: white;
                    padding: 1.5rem;
                    border-radius: var(--radius-lg);
                    box-shadow: var(--shadow-sm);
                    margin-bottom: 2rem;
                }
                .section-subtitle {
                    margin-bottom: 1.5rem;
                    font-size: 1.25rem;
                }
                .address-list {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
                    gap: 1rem;
                }
                .address-card {
                    border: 2px solid var(--color-border);
                    padding: 1rem;
                    border-radius: var(--radius-md);
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .address-card:hover {
                    border-color: var(--color-primary-light);
                }
                .address-card.selected {
                    border-color: var(--color-primary);
                    background-color: var(--color-primary-light);
                }
                .address-title {
                    font-size: 1rem;
                    font-weight: 600;
                    margin-bottom: 0.5rem;
                }
                .add-address-form {
                    margin-top: 1rem;
                    background: var(--color-surface);
                    padding: 1.5rem;
                    border-radius: var(--radius-md);
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }
                .form-actions {
                    display: flex;
                    justify-content: flex-end;
                    gap: 1rem;
                }
                .payment-options {
                    display: flex;
                    gap: 1rem;
                    flex-wrap: wrap;
                }
                .payment-option {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 1rem;
                    border: 2px solid var(--color-border);
                    border-radius: var(--radius-md);
                    cursor: pointer;
                    flex: 1;
                    min-width: 200px;
                    transition: all 0.2s;
                }
                .payment-option:hover {
                    border-color: var(--color-primary-light);
                }
                .payment-option.selected {
                    border-color: var(--color-primary);
                    background-color: var(--color-primary-light);
                    color: var(--color-primary);
                }
                .summary-items {
                    margin-bottom: 1rem;
                    max-height: 200px;
                    overflow-y: auto;
                }
                .summary-item {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 0.5rem;
                    font-size: 0.875rem;
                    color: var(--color-text-secondary);
                }
                @media (max-width: 768px) {
                    .checkout-grid {
                        grid-template-columns: 1fr;
                    }
                }
            `}</style>
        </div>
    );
}
