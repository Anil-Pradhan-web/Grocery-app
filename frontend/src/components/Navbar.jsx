import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Menu, X, Search } from 'lucide-react';
import { useState } from 'react';
import useCartStore from '../store/useCartStore';
import useAuthStore from '../store/useAuthStore';
import { LogOut } from 'lucide-react';
import './Navbar.css';

function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const { isAuthenticated, logout } = useAuthStore();
    const { cartItemsCount } = useCartStore();
    const count = cartItemsCount();

    // Search state
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();

    const handleSearch = (e) => {
        if (e.key === 'Enter') {
            navigate(`/products?search=${searchQuery}`);
            setIsMenuOpen(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="navbar">
            <div className="container">
                <div className="navbar-content">
                    {/* Logo */}
                    <Link to="/" className="navbar-logo">
                        <span className="logo-icon">🛒</span>
                        <span className="logo-text">FreshCart</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="navbar-links desktop-only">
                        <Link to="/" className="nav-link">Home</Link>
                        <Link to="/products" className="nav-link">Products</Link>
                        <Link to="/orders" className="nav-link">Orders</Link>
                    </div>

                    {/* Search Bar (Desktop) */}
                    <div className="navbar-search desktop-only">
                        <Search className="search-icon" size={20} />
                        <input
                            type="text"
                            placeholder="Search for products..."
                            className="search-input"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={handleSearch}
                        />
                    </div>

                    {/* Actions */}
                    <div className="navbar-actions">
                        <Link to="/cart" className="nav-icon-btn">
                            <ShoppingCart size={24} />
                            {count > 0 && (
                                <span className="cart-badge">{count}</span>
                            )}
                        </Link>

                        {isAuthenticated ? (
                            <div className="flex items-center gap-sm">
                                <Link to="/orders" className="nav-icon-btn" title="My Orders">
                                    <User size={24} />
                                </Link>
                                <button onClick={handleLogout} className="nav-icon-btn" title="Logout">
                                    <LogOut size={24} />
                                </button>
                            </div>
                        ) : (
                            <Link to="/login" className="btn btn-primary btn-sm desktop-only">
                                Login
                            </Link>
                        )}

                        {/* Mobile Menu Toggle */}
                        <button
                            className="mobile-menu-btn mobile-only"
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                        >
                            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                {isMenuOpen && (
                    <div className="mobile-menu animate-slide-in">
                        <div className="mobile-search">
                            <Search className="search-icon" size={20} />
                            <input
                                type="text"
                                placeholder="Search products..."
                                className="search-input"
                            />
                        </div>
                        <Link to="/" className="mobile-link" onClick={() => setIsMenuOpen(false)}>
                            Home
                        </Link>
                        <Link to="/products" className="mobile-link" onClick={() => setIsMenuOpen(false)}>
                            Products
                        </Link>
                        <Link to="/orders" className="mobile-link" onClick={() => setIsMenuOpen(false)}>
                            Orders
                        </Link>
                        {!isAuthenticated ? (
                            <Link to="/login" className="mobile-link" onClick={() => setIsMenuOpen(false)}>
                                Login
                            </Link>
                        ) : (
                            <button className="mobile-link text-left" onClick={() => { handleLogout(); setIsMenuOpen(false); }}>
                                Logout
                            </button>
                        )}
                    </div>
                )}
            </div>
        </nav>
    );
}

export default Navbar;
