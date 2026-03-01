import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, MapPin, Calendar, LogOut } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import axios from 'axios';
import { API_URL } from '../config';
import { toast } from 'react-hot-toast';

export default function Profile() {
    const navigate = useNavigate();
    const { user, isAuthenticated, logout } = useAuthStore();
    const [addresses, setAddresses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/login');
        } else {
            fetchAddresses();
        }
    }, [isAuthenticated]);

    const fetchAddresses = async () => {
        try {
            const res = await axios.get(`${API_URL}/api/users/addresses/`);
            const addressesData = res.data.results || res.data;
            setAddresses(Array.isArray(addressesData) ? addressesData : []);
        } catch (error) {
            console.error('Failed to fetch addresses', error);
            setAddresses([]);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        toast.success('Logged out successfully');
        navigate('/');
    };

    if (!isAuthenticated || !user) {
        return null;
    }

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <h1 className="section-title">My Profile</h1>

            <div className="profile-grid">
                {/* User Info Card */}
                <div className="profile-card">
                    <div className="card-header">
                        <h2>Personal Information</h2>
                    </div>
                    <div className="card-body">
                        <div className="info-row">
                            <User size={20} />
                            <div>
                                <label>Full Name</label>
                                <p>{user.first_name} {user.last_name}</p>
                            </div>
                        </div>
                        <div className="info-row">
                            <Mail size={20} />
                            <div>
                                <label>Email</label>
                                <p>{user.email}</p>
                            </div>
                        </div>
                        {user.phone_number && (
                            <div className="info-row">
                                <Phone size={20} />
                                <div>
                                    <label>Phone</label>
                                    <p>{user.phone_number}</p>
                                </div>
                            </div>
                        )}
                        <div className="info-row">
                            <Calendar size={20} />
                            <div>
                                <label>Member Since</label>
                                <p>{new Date(user.created_at).toLocaleDateString()}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Addresses Card */}
                <div className="profile-card">
                    <div className="card-header">
                        <h2>Saved Addresses</h2>
                        <button
                            className="btn btn-outline btn-sm"
                            onClick={() => navigate('/checkout')}
                        >
                            + Add Address
                        </button>
                    </div>
                    <div className="card-body">
                        {loading ? (
                            <p>Loading addresses...</p>
                        ) : addresses.length === 0 ? (
                            <div className="empty-state">
                                <MapPin size={48} className="text-secondary" />
                                <p>No saved addresses</p>
                                <button
                                    className="btn btn-primary btn-sm"
                                    onClick={() => navigate('/checkout')}
                                >
                                    Add Your First Address
                                </button>
                            </div>
                        ) : (
                            <div className="addresses-list">
                                {addresses.map((addr) => (
                                    <div key={addr.id} className="address-item">
                                        <div className="address-header">
                                            <strong>{addr.address_type || addr.title}</strong>
                                            {addr.is_default && (
                                                <span className="default-badge">Default</span>
                                            )}
                                        </div>
                                        <p className="address-text">
                                            {addr.street_address || addr.address_line1}
                                            {addr.apartment && `, ${addr.apartment}`}
                                        </p>
                                        <p className="address-text">
                                            {addr.city}, {addr.state} - {addr.pincode}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="profile-card">
                    <div className="card-header">
                        <h2>Quick Actions</h2>
                    </div>
                    <div className="card-body">
                        <button
                            className="action-btn"
                            onClick={() => navigate('/orders')}
                        >
                            <Package size={20} />
                            <span>My Orders</span>
                        </button>
                        <button
                            className="action-btn"
                            onClick={() => navigate('/cart')}
                        >
                            <ShoppingCart size={20} />
                            <span>My Cart</span>
                        </button>
                        <button
                            className="action-btn logout-btn"
                            onClick={handleLogout}
                        >
                            <LogOut size={20} />
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </div>

            <style>{`
                .profile-grid {
                    display: grid;
                    gap: 1.5rem;
                    max-width: 1000px;
                }
                .profile-card {
                    background: white;
                    border-radius: var(--radius-lg);
                    box-shadow: var(--shadow-md);
                    overflow: hidden;
                }
                .card-header {
                    padding: 1.5rem;
                    border-bottom: 1px solid var(--color-border);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .card-header h2 {
                    font-size: 1.25rem;
                    font-weight: 700;
                    margin: 0;
                }
                .card-body {
                    padding: 1.5rem;
                }
                .info-row {
                    display: flex;
                    gap: 1rem;
                    padding: 1rem 0;
                    border-bottom: 1px solid var(--color-surface);
                }
                .info-row:last-child {
                    border-bottom: none;
                }
                .info-row label {
                    font-size: 0.875rem;
                    color: var(--color-text-secondary);
                    display: block;
                    margin-bottom: 0.25rem;
                }
                .info-row p {
                    margin: 0;
                    font-weight: 600;
                }
                .addresses-list {
                    display: grid;
                    gap: 1rem;
                }
                .address-item {
                    padding: 1rem;
                    background: var(--color-surface);
                    border-radius: var(--radius-md);
                    border: 1px solid var(--color-border);
                }
                .address-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 0.5rem;
                }
                .default-badge {
                    background: var(--color-primary);
                    color: white;
                    padding: 0.25rem 0.5rem;
                    border-radius: var(--radius-sm);
                    font-size: 0.75rem;
                    font-weight: 600;
                }
                .address-text {
                    margin: 0.25rem 0;
                    color: var(--color-text-secondary);
                    font-size: 0.875rem;
                }
                .empty-state {
                    text-align: center;
                    padding: 2rem;
                }
                .empty-state .text-secondary {
                    color: var(--color-text-secondary);
                    margin-bottom: 1rem;
                }
                .action-btn {
                    width: 100%;
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    padding: 1rem;
                    background: var(--color-surface);
                    border: 1px solid var(--color-border);
                    border-radius: var(--radius-md);
                    cursor: pointer;
                    transition: all var(--transition-base);
                    margin-bottom: 0.75rem;
                }
                .action-btn:hover {
                    background: var(--color-primary-light);
                    border-color: var(--color-primary);
                }
                .logout-btn {
                    color: var(--color-danger);
                    border-color: var(--color-danger-light);
                }
                .logout-btn:hover {
                    background: var(--color-danger-light);
                    border-color: var(--color-danger);
                }
            `}</style>
        </div>
    );
}

// Import missing icons
import { Package, ShoppingCart } from 'lucide-react';
