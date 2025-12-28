import React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutGrid, PlusCircle, LogOut, Moon, Network } from 'lucide-react';

export const Layout: React.FC = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
            <header className="border-b border-indigo-500/20 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
                <div className="container mx-auto px-4 h-16 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2 font-bold text-xl text-indigo-400 hover:text-indigo-300 transition-colors">
                        <Moon className="w-6 h-6" />
                        <span className="bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
                            DreamStream
                        </span>
                    </Link>

                    <nav className="flex items-center gap-6">
                        {isAuthenticated ? (
                            <>
                                <NavLink to="/dashboard" className={({ isActive }) => `flex items-center space-x-3 p-3 rounded-xl transition-all ${isActive ? 'bg-purple-600/20 text-purple-300' : 'hover:bg-white/5 text-white/70'}`}>
                                    <LayoutGrid size={20} />
                                    <span>Dashboard</span>
                                </NavLink>
                                <NavLink to="/mindmap" className={({ isActive }) => `flex items-center space-x-3 p-3 rounded-xl transition-all ${isActive ? 'bg-purple-600/20 text-purple-300' : 'hover:bg-white/5 text-white/70'}`}>
                                    <Network size={20} />
                                    <span>Mind Map</span>
                                </NavLink>
                                <NavLink to="/create" className={({ isActive }) => `flex items-center space-x-3 p-3 rounded-xl transition-all ${isActive ? 'bg-purple-600/20 text-purple-300' : 'hover:bg-white/5 text-white/70'}`}>
                                    <PlusCircle size={20} />
                                    <span>New Dream</span>
                                </NavLink>

                                <div className="flex items-center gap-4 ml-4 pl-4 border-l border-slate-800">
                                    <span className="text-sm text-slate-500 hidden md:block">
                                        {user?.full_name || user?.email}
                                    </span>
                                    <button
                                        onClick={handleLogout}
                                        className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-rose-400"
                                        title="Logout"
                                    >
                                        <LogOut className="w-5 h-5" />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="text-slate-400 hover:text-white transition-colors">
                                    Login
                                </Link>
                                <Link
                                    to="/register"
                                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors font-medium shadow-[0_0_15px_-3px_rgba(79,70,229,0.4)]"
                                >
                                    Get Started
                                </Link>
                            </>
                        )}
                    </nav>
                </div>
            </header>

            <main className="flex-grow container mx-auto px-4 py-8">
                <Outlet />
            </main>

            <footer className="border-t border-slate-900 py-6 text-center text-slate-600 text-sm">
                <p>© {new Date().getFullYear()} DreamStream. All rights reserved.</p>
            </footer>
        </div>
    );
};
