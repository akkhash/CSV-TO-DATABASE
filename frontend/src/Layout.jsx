import React, { useState } from 'react';
import { Outlet, Navigate, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

const navItems = [
    { icon: '🏠', label: 'Dashboard', to: '/' },
    { icon: '📤', label: 'Upload CSV', to: '/upload' },
    { icon: '📋', label: 'View Data', to: '/data' },
    { icon: '📊', label: 'Charts', to: '/charts' },
];

const Sidebar = ({ collapsed, toggleCollapse }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div
            className={`relative flex flex-col shrink-0 min-h-screen transition-all duration-300 ease-in-out z-20
                       bg-white border-r-2 border-obsidian shadow-[4px_0_0_0_#0f0f11]
                       ${collapsed ? 'w-[80px]' : 'w-[260px]'}`}
        >
            <button
                onClick={toggleCollapse}
                className="absolute top-6 -right-3 w-6 h-6 flex items-center justify-center 
                           bg-gold border-2 border-obsidian rounded-none text-obsidian font-bold
                           hover:bg-gold-light shadow-brutal-black hover:-translate-y-0.5 hover:-translate-x-0.5
                           transition-all z-30 text-[10px]"
            >
                {collapsed ? '▶' : '◀'}
            </button>

            <div className={`flex items-center gap-3 border-b-2 border-obsidian overflow-hidden
                            ${collapsed ? 'p-5 py-6 justify-center' : 'p-6'}`}>
                <div className="flex-shrink-0 w-8 h-8 rounded-none bg-gold border-2 border-obsidian flex items-center justify-center shadow-brutal-black">
                    <span className="text-obsidian font-serif font-bold text-lg leading-none">C</span>
                </div>
                <span className={`text-obsidian font-serif font-bold text-xl whitespace-nowrap
                                transition-opacity duration-200 ${collapsed ? 'opacity-0 hidden' : 'opacity-100'}`}>
                    CSV loader
                </span>
            </div>

            <nav className="flex-1 px-4 py-6 flex flex-col gap-3">
                {navItems.map(item => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.to === '/'}
                        className={({ isActive }) => `
                            flex items-center gap-3 px-3 py-3 rounded-none cursor-pointer
                            transition-all duration-200 overflow-hidden whitespace-nowrap group
                            ${isActive
                                ? 'bg-gold text-obsidian shadow-brutal-black border-2 border-obsidian font-bold -translate-y-1 -translate-x-1'
                                : 'bg-transparent text-gray-600 hover:bg-marble hover:text-obsidian hover:border-2 hover:border-obsidian hover:shadow-brutal-black font-semibold border-2 border-transparent'
                            }
                        `}
                    >
                        {({ isActive }) => (
                            <>
                                <span className="flex-shrink-0 w-6 text-center text-lg transition-transform duration-200 group-hover:scale-110">
                                    {item.icon}
                                </span>
                                <span className={`transition-opacity duration-200 whitespace-nowrap
                                                ${collapsed ? 'opacity-0 w-0' : 'opacity-100'}`}>
                                    {item.label}
                                </span>
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t-2 border-obsidian">
                <div className="flex items-center gap-3 p-2 rounded-none bg-marble border-2 border-obsidian shadow-[2px_2px_0px_0px_#0f0f11] overflow-hidden mb-3">
                    <div className="w-8 h-8 bg-obsidian flex items-center justify-center text-gold font-bold text-sm shrink-0 border border-obsidian">
                        {user?.username?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div className={`overflow-hidden transition-opacity duration-200 flex-1 ${collapsed ? 'opacity-0 w-0' : 'opacity-100'}`}>
                        <div className="text-obsidian font-bold text-sm truncate">{user?.username || 'User'}</div>
                        <div className="text-gray-500 font-semibold text-xs truncate uppercase tracking-wider">{user?.role || 'User'}</div>
                    </div>
                </div>

                <button
                    onClick={handleLogout}
                    className="flex justify-center items-center gap-2 px-3 py-2 w-full rounded-none cursor-pointer
                               bg-white text-red-600 font-bold border-2 border-red-600 shadow-[3px_3px_0px_0px_#dc2626]
                               hover:bg-red-50 hover:-translate-y-0.5 hover:-translate-x-0.5 hover:shadow-[5px_5px_0px_0px_#dc2626]
                               active:translate-y-1 active:translate-x-1 active:shadow-none transition-all duration-200 group"
                >
                    <span className="text-lg group-hover:-translate-x-1 transition-transform">🚪</span>
                    <span className={`transition-opacity duration-200 whitespace-nowrap ${collapsed ? 'opacity-0 hidden' : 'opacity-100'}`}>
                        Logout
                    </span>
                </button>
            </div>
        </div>
    );
};

export const Layout = () => {
    const { user } = useAuth();
    const [collapsed, setCollapsed] = useState(false);

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="flex min-h-screen w-full relative">
            <Sidebar collapsed={collapsed} toggleCollapse={() => setCollapsed(c => !c)} />

            <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden relative z-10 bg-transparent">
                {/* Header */}
                <header className="h-[72px] bg-white border-b-2 border-obsidian px-8 flex items-center justify-between sticky top-0 z-20 shrink-0 shadow-sm">
                    <div className="flex items-center">
                        <h2 className="text-gray-600 font-medium tracking-wide">
                            Welcome back, <span className="text-obsidian font-bold ml-1">{user?.username}</span> <span className="inline-block animate-bounce ml-1">👋</span>
                        </h2>
                    </div>

                    <div className="px-4 py-1 bg-gold border-2 border-obsidian text-obsidian text-xs font-bold tracking-widest uppercase shadow-[2px_2px_0_0_#0f0f11] flex items-center gap-2">
                        <span className="w-2 h-2 bg-obsidian border border-obsidian"></span>
                        {user?.role}
                    </div>
                </header>

                {/* Main Content Area */}
                <main className="flex-1 overflow-auto p-4 md:p-8 custom-scrollbar relative z-10">
                    <div className="max-w-7xl mx-auto h-full flex flex-col">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};
