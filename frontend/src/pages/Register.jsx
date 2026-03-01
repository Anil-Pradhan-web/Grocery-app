import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Phone } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import { toast } from 'react-hot-toast';

export default function Register() {
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        phone_number: '',
        password: '',
        confirm_password: '' // Note: Backend usually doesn't need confirm_pass if we validate on front, but good practice
    });
    const [loading, setLoading] = useState(false);
    const { register, login } = useAuthStore();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.password !== formData.confirm_password) {
            return toast.error("Passwords don't match");
        }

        setLoading(true);
        try {
            await register(formData);
            toast.success('Account created successfully!');
            // Auto login
            await login(formData.email, formData.password);
            navigate('/');
        } catch (error) {
            // Handle specific backend errors
            const msg = error.response?.data?.email?.[0] || 'Registration failed';
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <h1 className="auth-title">Create Account</h1>
                    <p className="auth-subtitle">Join FreshCart today</p>
                </div>

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="grid grid-cols-2 gap-md">
                        <div className="form-group">
                            <label className="form-label">First Name</label>
                            <div className="input-with-icon">
                                <User className="input-icon" size={20} />
                                <input
                                    type="text"
                                    name="first_name"
                                    className="form-input pl-10"
                                    placeholder="John"
                                    value={formData.first_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Last Name</label>
                            <input
                                type="text"
                                name="last_name"
                                className="form-input"
                                placeholder="Doe"
                                value={formData.last_name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <div className="input-with-icon">
                            <Mail className="input-icon" size={20} />
                            <input
                                type="email"
                                name="email"
                                className="form-input pl-10"
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Phone Number</label>
                        <div className="input-with-icon">
                            <Phone className="input-icon" size={20} />
                            <input
                                type="tel"
                                name="phone_number"
                                className="form-input pl-10"
                                placeholder="+91 9876543210"
                                value={formData.phone_number}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <div className="input-with-icon">
                            <Lock className="input-icon" size={20} />
                            <input
                                type="password"
                                name="password"
                                className="form-input pl-10"
                                placeholder="Create a password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                minLength={8}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Confirm Password</label>
                        <div className="input-with-icon">
                            <Lock className="input-icon" size={20} />
                            <input
                                type="password"
                                name="confirm_password"
                                className="form-input pl-10"
                                placeholder="Confirm password"
                                value={formData.confirm_password}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary w-full btn-lg"
                        disabled={loading}
                    >
                        {loading ? <div className="spinner-sm"></div> : 'Create Account'}
                    </button>
                </form>

                <div className="auth-footer">
                    <p>
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary font-bold">
                            Sign In
                        </Link>
                    </p>
                </div>
            </div>

            <style>{`
                /* Reusing styles from Login.jsx or global */
                .auth-container {
                    min-height: 80vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 2rem;
                    background: var(--color-surface);
                }
                .auth-card {
                    background: white;
                    padding: 3rem;
                    border-radius: var(--radius-xl);
                    box-shadow: var(--shadow-lg);
                    width: 100%;
                    max-width: 550px;
                }
                .auth-header { text-align: center; margin-bottom: 2.5rem; }
                .auth-title { margin-bottom: 0.5rem; font-size: 2rem; }
                .input-with-icon { position: relative; }
                .input-icon {
                    position: absolute; left: 1rem; top: 50%;
                    transform: translateY(-50%); color: var(--color-text-tertiary);
                }
                .pl-10 { padding-left: 3rem; }
                .auth-footer {
                    text-align: center; margin-top: 2rem; padding-top: 1.5rem;
                    border-top: 1px solid var(--color-border); color: var(--color-text-secondary);
                }
                .spinner-sm {
                    width: 20px; height: 20px; border: 2px solid rgba(255,255,255,0.3);
                    border-top-color: white; border-radius: 50%; animation: spin 1s linear infinite;
                }
            `}</style>
        </div>
    );
}
