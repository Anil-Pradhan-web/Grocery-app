import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Truck, CreditCard, Sparkles } from 'lucide-react';
import axios from 'axios';
import { API_URL } from '../config';
import './Home.css';

function Home() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    // Category icon mapping
    const categoryIcons = {
        'Fruits & Vegetables': { icon: '🥗', color: '#10b981' },
        'Dairy & Breakfast': { icon: '🥛', color: '#3b82f6' },
        'Bakery & Snacks': { icon: '🍪', color: '#f59e0b' },
        'Beverages': { icon: '🥤', color: '#ec4899' },
        'Staples': { icon: '🌾', color: '#8b5cf6' },
        'Personal Care': { icon: '🧴', color: '#06b6d4' },
    };

    const fetchCategories = async () => {
        try {
            const response = await axios.get(`${API_URL}/api/products/categories/`);
            // Handle paginated response - extract results array
            const categoriesData = response.data.results || response.data;

            if (Array.isArray(categoriesData)) {
                setCategories(categoriesData);
            } else {
                console.error('Categories response is not an array:', response.data);
                setCategories([]);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
            setCategories([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const features = [
        {
            icon: <Truck size={32} />,
            title: 'Fast Delivery',
            description: 'Get your groceries delivered within 2 hours'
        },
        {
            icon: <ShoppingBag size={32} />,
            title: 'Fresh Products',
            description: 'Handpicked fresh items every day'
        },
        {
            icon: <CreditCard size={32} />,
            title: 'Secure Payment',
            description: 'Multiple payment options available'
        },
        {
            icon: <Sparkles size={32} />,
            title: 'Best Prices',
            description: 'Competitive prices on all products'
        },
    ];

    return (
        <div className="home-page">
            {/* Hero Section */}
            <section className="hero-section">
                <div className="container">
                    <div className="hero-content">
                        <div className="hero-text">
                            <h1 className="hero-title animate-fade-in">
                                Fresh Groceries
                                <span className="gradient-text"> Delivered</span>
                                <br />
                                To Your Doorstep
                            </h1>
                            <p className="hero-description animate-fade-in">
                                Shop from a wide range of fresh fruits, vegetables, dairy products, and more.
                                Get everything delivered within hours!
                            </p>
                            <div className="hero-actions animate-fade-in">
                                <Link to="/products" className="btn btn-primary btn-lg">
                                    Start Shopping
                                    <ArrowRight size={20} />
                                </Link>
                                <Link to="/products" className="btn btn-outline btn-lg">
                                    Browse Products
                                </Link>
                            </div>
                        </div>
                        <div className="hero-image animate-fade-in">
                            <div className="hero-image-placeholder">
                                <span className="hero-emoji">🛒</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Categories Section */}
            <section className="categories-section">
                <div className="container">
                    <h2 className="section-title">Shop by Category</h2>
                    <p className="section-subtitle">Browse our wide range of fresh products</p>

                    {loading ? (
                        <div className="categories-grid">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <div key={i} className="category-card skeleton">
                                    <div className="skeleton-icon"></div>
                                    <div className="skeleton-text"></div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="categories-grid">
                            {categories.map((category) => {
                                const iconData = categoryIcons[category.name] || { icon: '📦', color: '#6b7280' };
                                return (
                                    <Link
                                        key={category.id}
                                        to={`/products?category=${category.slug}`}
                                        className="category-card"
                                        style={{ '--category-color': iconData.color }}
                                    >
                                        <span className="category-icon">{iconData.icon}</span>
                                        <h3 className="category-name">{category.name}</h3>
                                        <p className="category-count">{category.product_count || 0} products</p>
                                        <div className="category-arrow">→</div>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* Features Section */}
            <section className="features-section">
                <div className="container">
                    <h2 className="section-title">Why Choose FreshCart?</h2>
                    <div className="features-grid">
                        {features.map((feature, index) => (
                            <div key={index} className="feature-card">
                                <div className="feature-icon">{feature.icon}</div>
                                <h3 className="feature-title">{feature.title}</h3>
                                <p className="feature-description">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-section">
                <div className="container">
                    <div className="cta-content">
                        <h2 className="cta-title">Ready to Start Shopping?</h2>
                        <p className="cta-description">
                            Join thousands of happy customers who trust FreshCart for their daily grocery needs.
                        </p>
                        <Link to="/products" className="btn btn-primary btn-lg">
                            Explore Products
                            <ArrowRight size={20} />
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default Home;
