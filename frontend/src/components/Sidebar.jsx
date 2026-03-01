import React from 'react';
import { NavLink } from 'react-router-dom';
import { FiHome, FiUploadCloud, FiDatabase, FiPieChart, FiX } from 'react-icons/fi';
import { cn } from '../utils/cn';

export const Sidebar = ({ isOpen, toggleSidebar }) => {
    const navItems = [
        { name: 'Dashboard', path: '/', icon: <FiHome size={20} /> },
        { name: 'Upload CSV', path: '/upload', icon: <FiUploadCloud size={20} /> },
        { name: 'View Data', path: '/data', icon: <FiDatabase size={20} /> },
        { name: 'Visualizations', path: '/charts', icon: <FiPieChart size={20} /> },
    ];

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-20 md:hidden"
                    onClick={toggleSidebar}
                />
            )}

            <aside
                className={cn(
                    "fixed md:static inset-y-0 left-0 z-30 w-64 bg-white dark:bg-dark-card border-r border-gray-200 dark:border-dark-border transform transition-transform duration-300 ease-in-out md:translate-x-0",
                    isOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <div className="h-16 flex items-center justify-between px-4 border-b border-gray-200 dark:border-dark-border md:hidden">
                    <span className="font-bold text-lg text-gray-900 dark:text-white">Menu</span>
                    <button onClick={toggleSidebar} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                        <FiX size={24} />
                    </button>
                </div>

                <nav className="p-4 space-y-2">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.path}
                            className={({ isActive }) => cn(
                                "flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors",
                                isActive
                                    ? "bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400"
                                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-border hover:text-gray-900 dark:hover:text-white"
                            )}
                            onClick={() => {
                                if (window.innerWidth < 768) toggleSidebar();
                            }}
                        >
                            {item.icon}
                            {item.name}
                        </NavLink>
                    ))}
                </nav>
            </aside>
        </>
    );
};
