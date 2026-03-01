import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const StatCard = ({ icon, title, value, iconBg }) => (
    <div className="card p-6 flex items-start gap-4 hover:-translate-y-1 hover:-translate-x-1 hover:shadow-brutal-black-lg transition-all duration-300">
        <div className={`w-14 h-14 border-2 border-obsidian flex items-center justify-center text-3xl shrink-0 shadow-brutal-black ${iconBg}`}>
            {icon}
        </div>
        <div>
            <p className="text-gray-600 text-sm font-bold mb-1 uppercase tracking-widest">{title}</p>
            <h3 className="text-4xl font-extrabold text-obsidian m-0 font-serif">{value}</h3>
        </div>
    </div>
);

export const Dashboard = () => {
    const [stats, setStats] = useState({ totalUploads: 0, totalRecords: 0, totalUsers: 0, recentUploads: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        api.get('/stats')
            .then(r => setStats(r.data.data))
            .catch(() => setError('Failed to load stats'))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="animate-in fade-in duration-500">
            <div className="mb-8 border-b-2 border-obsidian pb-6">
                <h1 className="text-4xl font-extrabold text-obsidian mb-2 tracking-tight font-serif">Dashboard Overview</h1>
                <p className="text-gray-600 font-bold uppercase tracking-widest text-sm">Track your data uploads and usage statistics</p>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 border-2 border-red-600 shadow-[4px_4px_0_0_#dc2626] text-red-600 font-bold text-sm flex items-start gap-3">
                    <span className="text-xl leading-none">⚠️</span>
                    <span>{error}</span>
                </div>
            )}

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
                <StatCard
                    icon="📤"
                    title="Total Uploads"
                    value={loading ? '...' : stats.totalUploads}
                    iconBg="bg-blue-100"
                />
                <StatCard
                    icon="📊"
                    title="Total Records"
                    value={loading ? '...' : stats.totalRecords?.toLocaleString()}
                    iconBg="bg-emerald-100"
                />
                <StatCard
                    icon="👥"
                    title="Total Users"
                    value={loading ? '...' : (stats.totalUsers ?? '—')}
                    iconBg="bg-purple-100"
                />
            </div>

            {/* Quick Actions */}
            <div className="card p-6 mb-8">
                <h2 className="text-2xl font-bold text-obsidian font-serif mb-6 flex items-center gap-2">
                    <span className="text-gold">⚡</span> Quick Actions
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                        { icon: '📤', label: 'Upload CSV', to: '/upload', hoverClass: 'hover:-translate-y-1 hover:-translate-x-1 hover:shadow-brutal-black-lg hover:bg-gold' },
                        { icon: '📋', label: 'View Data', to: '/data', hoverClass: 'hover:-translate-y-1 hover:-translate-x-1 hover:shadow-brutal-black-lg hover:bg-gold' },
                        { icon: '📊', label: 'Charts', to: '/charts', hoverClass: 'hover:-translate-y-1 hover:-translate-x-1 hover:shadow-brutal-black-lg hover:bg-gold' },
                    ].map(a => (
                        <Link
                            to={a.to}
                            key={a.to}
                            className={`bg-marble border-2 border-obsidian p-5 text-center cursor-pointer transition-all duration-300 group ${a.hoverClass}`}
                        >
                            <span className="text-3xl block mb-3 opacity-90 transition-transform duration-300">{a.icon}</span>
                            <span className={`text-sm font-bold text-obsidian uppercase tracking-wider`}>{a.label}</span>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Recent Uploads */}
            <div className="card p-6">
                <h2 className="text-2xl font-bold text-obsidian font-serif mb-6 flex items-center gap-2">
                    <span className="text-gold">🕒</span> Recent Uploads
                </h2>
                {!loading && stats.recentUploads?.length > 0 ? (
                    <div className="overflow-x-auto custom-scrollbar pb-2">
                        <table className="w-full whitespace-nowrap border-2 border-obsidian">
                            <thead>
                                <tr className="border-b-2 border-obsidian bg-marble">
                                    <th className="px-4 py-3 text-left text-xs font-bold text-obsidian uppercase tracking-widest border-r-2 border-obsidian">Dataset Name</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-obsidian uppercase tracking-widest border-r-2 border-obsidian">Upload Date</th>
                                    <th className="px-4 py-3 text-left text-xs font-bold text-obsidian uppercase tracking-widest">Records</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y-2 divide-obsidian">
                                {stats.recentUploads.map((ds, i) => (
                                    <tr key={i} className="hover:bg-marble transition-colors bg-white">
                                        <td className="px-4 py-4 text-sm text-obsidian font-bold border-r-2 border-obsidian">
                                            {ds.name}
                                        </td>
                                        <td className="px-4 py-4 text-sm text-gray-700 font-medium border-r-2 border-obsidian">
                                            {new Date(ds.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td className="px-4 py-4 text-sm">
                                            <span className="inline-block px-3 py-1 text-xs font-bold bg-gold border-2 border-obsidian text-obsidian shadow-[2px_2px_0_0_#0f0f11]">
                                                {ds.total_records?.toLocaleString() ?? '—'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-12 text-gray-500 bg-marble border-2 border-obsidian border-dashed">
                        {loading ? (
                            <span className="flex items-center justify-center gap-2 font-bold animate-pulse text-obsidian">
                                <span>Loading Data...</span>
                            </span>
                        ) : '📭 No uploads yet. Start by uploading a CSV file!'}
                    </div>
                )}
            </div>
        </div>
    );
};
