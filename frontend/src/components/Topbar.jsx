import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FiSun, FiMoon, FiLogOut, FiMenu } from 'react-icons/fi';
import { Button } from './Button';

export const Topbar = ({ toggleSidebar }) => {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();

    return (
        <header className="bg-white dark:bg-dark-card border-b border-gray-200 dark:border-dark-border h-16 flex items-center justify-between px-4 sticky top-0 z-10 transition-colors duration-200">
            <div className="flex items-center">
                <button
                    onClick={toggleSidebar}
                    className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 md:hidden focus:outline-none"
                >
                    <FiMenu size={24} />
                </button>
                <div className="ml-4 md:ml-0 font-bold text-xl text-primary-600 dark:text-primary-500 flex items-center gap-2">
                    <span className="bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 p-1 rounded-md">
                        CSV
                    </span>
                    Loader
                </div>
            </div>

            <div className="flex items-center gap-4">
                <button
                    onClick={toggleTheme}
                    className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-dark-border transition-colors"
                >
                    {theme === 'dark' ? <FiSun size={20} /> : <FiMoon size={20} />}
                </button>

                {user && (
                    <div className="flex items-center gap-4">
                        <div className="hidden sm:block text-sm">
                            <span className="text-gray-900 dark:text-gray-100 font-medium">{user.username}</span>
                            <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                                {user.role}
                            </span>
                        </div>
                        <Button variant="secondary" onClick={logout} className="p-2 !px-2" title="Logout">
                            <FiLogOut size={18} />
                        </Button>
                    </div>
                )}
            </div>
        </header>
    );
};
