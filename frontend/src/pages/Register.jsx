import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export const Register = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [formData, setFormData] = useState({ username: '', password: '', role: 'User' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await api.post('/auth/register', formData);
            const data = response.data.data;
            login(data, data.token);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.detail || err.response?.data?.error || 'Failed to register');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center relative bg-transparent py-12 px-4 sm:px-6 lg:px-8 z-10">

            <div className="w-full max-w-md relative z-20">
                {/* Logo Section */}
                <div className="text-center mb-8 transform -translate-y-4">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-none bg-gold border-2 border-obsidian shadow-brutal-black mb-4 group hover:-translate-y-1 hover:-translate-x-1 hover:shadow-brutal-black-lg transition-all duration-300">
                        <span className="text-4xl text-obsidian">📊</span>
                    </div>
                    <h1 className="text-4xl font-extrabold tracking-tight text-obsidian mb-2 font-serif">
                        Join Platform
                    </h1>
                    <p className="text-gold-dark text-sm font-bold tracking-widest uppercase">
                        Create your free account
                    </p>
                </div>

                {/* Register Form Card */}
                <div className="card p-8 sm:p-10">
                    <div className="mb-8 border-b-2 border-marble-dark pb-6">
                        <h2 className="text-3xl font-bold text-obsidian font-serif mb-2">Create Account</h2>
                        <p className="text-gray-600 text-sm font-medium">
                            Already have an account?{' '}
                            <Link to="/login" className="text-gold-dark hover:text-obsidian font-bold underline decoration-2 underline-offset-4 transition-colors">
                                Sign in here
                            </Link>
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border-2 border-red-600 shadow-[4px_4px_0_0_#dc2626] text-red-600 font-bold text-sm flex items-start gap-3">
                            <span className="text-xl leading-none">⚠️</span>
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-obsidian mb-2 uppercase tracking-wide">Username</label>
                            <input
                                type="text"
                                required
                                className="input-field"
                                placeholder="Choose a username"
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-obsidian mb-2 uppercase tracking-wide">Password</label>
                            <input
                                type="password"
                                required
                                className="input-field"
                                placeholder="Create a strong password"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-obsidian mb-3 uppercase tracking-wide">Role Selection</label>
                            <div className="flex gap-4">
                                <div
                                    className={`flex-1 p-3 flex items-center justify-center gap-2 cursor-pointer transition-all duration-200
                                                ${formData.role === 'User'
                                            ? 'bg-gold border-2 border-obsidian text-obsidian shadow-brutal-black -translate-y-1 -translate-x-1'
                                            : 'bg-marble border-2 border-obsidian text-gray-500 hover:bg-white hover:-translate-y-0.5 hover:-translate-x-0.5 hover:shadow-brutal-black-lg'}`}
                                    onClick={() => setFormData({ ...formData, role: 'User' })}
                                >
                                    <span>👤</span>
                                    <span className="font-bold text-sm">User</span>
                                </div>
                                <div
                                    className={`flex-1 p-3 flex items-center justify-center gap-2 cursor-pointer transition-all duration-200
                                                ${formData.role === 'Admin'
                                            ? 'bg-obsidian border-2 border-obsidian text-gold shadow-[4px_4px_0_0_#d4af37] -translate-y-1 -translate-x-1'
                                            : 'bg-marble border-2 border-obsidian text-gray-500 hover:bg-white hover:-translate-y-0.5 hover:-translate-x-0.5 hover:shadow-brutal-black-lg'}`}
                                    onClick={() => setFormData({ ...formData, role: 'Admin' })}
                                >
                                    <span>🛡️</span>
                                    <span className="font-bold text-sm">Admin</span>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn mt-8 text-lg"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Processing...
                                </span>
                            ) : 'Create Your Account'}
                        </button>
                    </form>
                </div>

                <div className="mt-8 text-center text-gray-500 font-bold text-xs tracking-widest uppercase">
                    © 2026 CSV LOADER PLATFORM
                </div>
            </div>
        </div>
    );
};
