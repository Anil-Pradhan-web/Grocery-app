import { useState, useEffect } from 'react';
import axios from 'axios';
import { useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { API_URL } from '../config';
import { Filter, Search } from 'lucide-react';

export default function Products() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchParams, setSearchParams] = useSearchParams();

    // Filter states
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');

    useEffect(() => {
        fetchProducts();
    }, [searchParams]);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const category = searchParams.get('category');
            const search = searchParams.get('search');

            let url = `${API_URL}/api/products/`;
            const params = {};
            if (category) params.category = category; // Configured in ProductFilter
            // Backend `ProductFilter` usually generic. Let's check `backend/apps/products/filters.py` if needed.
            // But usually `?category=slug` is standard if filterset fields are set.
            // Actually `ProductListView` has `filterset_class = ProductFilter`.

            if (search) params.search = search;

            const response = await axios.get(url, { params });
            // The response might be paginated. standard DRF pagination: { count: 10, next: ..., previous: ..., results: [] }
            // If pagination is on (PAGE_SIZE=20 in settings), response.data.results is the array.

            if (response.data.results) {
                setProducts(response.data.results);
            } else {
                setProducts(response.data); // If no pagination
            }
        } catch (err) {
            console.error(err);
            setError('Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setSearchParams({ search: searchTerm });
    };

    return (
        <div className="container" style={{ padding: '2rem 0' }}>
            <div className="products-header">
                <h1 className="section-title">Our Products</h1>

                {/* Search Bar */}
                <form onSubmit={handleSearch} className="search-form">
                    <div className="search-input-wrapper">
                        <Search className="search-icon" size={20} />
                        <input
                            type="text"
                            placeholder="Search products..."
                            className="form-input search-input"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </form>
            </div>

            {loading ? (
                <div className="products-grid grid grid-cols-4">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                        <div key={i} className="card skeleton-card">
                            <div className="skeleton-image"></div>
                            <div className="card-body">
                                <div className="skeleton-text w-3-4 mb-2"></div>
                                <div className="skeleton-text w-1-2 mb-4"></div>
                                <div className="skeleton-btn"></div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : error ? (
                <div className="error-state">
                    <p>{error}</p>
                    <button onClick={fetchProducts} className="btn btn-secondary">Try Again</button>
                </div>
            ) : (
                <>
                    {products.length === 0 ? (
                        <div className="empty-state">
                            <p>No products found.</p>
                        </div>
                    ) : (
                        <div className="products-grid grid grid-cols-4">
                            {products.map((product) => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                </>
            )}

            <style>{`
                .products-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 2rem;
                    flex-wrap: wrap;
                    gap: 1rem;
                }
                .search-form {
                    flex: 1;
                    max-width: 400px;
                }
                .search-input-wrapper {
                    position: relative;
                }
                .search-icon {
                    position: absolute;
                    left: 12px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: var(--color-text-tertiary);
                }
                .search-input {
                    padding-left: 40px;
                }
                .skeleton-card {
                    height: 100%;
                    background: white;
                }
                .skeleton-image {
                    padding-top: 75%;
                    background: var(--color-surface);
                    animation: pulse 1.5s infinite;
                }
                .skeleton-text {
                    height: 1rem;
                    background: var(--color-surface);
                    border-radius: var(--radius-sm);
                    animation: pulse 1.5s infinite;
                }
                .skeleton-btn {
                    height: 2.5rem;
                    background: var(--color-surface);
                    border-radius: var(--radius-lg);
                    animation: pulse 1.5s infinite;
                }
                .w-3-4 { width: 75%; }
                .w-1-2 { width: 50%; }
                .mb-2 { margin-bottom: 0.5rem; }
                .mb-4 { margin-bottom: 1rem; }
                .error-state, .empty-state {
                    text-align: center;
                    padding: 4rem;
                    color: var(--color-text-secondary);
                }
                @media (max-width: 768px) {
                    .products-header {
                        flex-direction: column;
                        align-items: stretch;
                    }
                    .search-form {
                        max-width: 100%;
                    }
                }
            `}</style>
        </div>
    );
}
