import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { auth } from '../firebase';
import { Film, User, LogOut, LayoutDashboard, Ticket } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, userRole } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/login');
  };

  return (
    <nav className="bg-gray-900 text-white sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <Film className="w-8 h-8 text-red-600 group-hover:scale-110 transition-transform" />
            <span className="text-2xl font-bold tracking-tighter">CINE<span className="text-red-600">PASS</span></span>
          </Link>

          <div className="flex items-center gap-6">
            {user ? (
              <>
                {userRole === 'admin' && (
                  <Link to="/admin" className="flex items-center gap-1 hover:text-red-500 transition-colors">
                    <LayoutDashboard className="w-5 h-5" />
                    <span className="hidden sm:inline">Admin</span>
                  </Link>
                )}
                <Link to="/my-bookings" className="flex items-center gap-1 hover:text-red-500 transition-colors">
                  <Ticket className="w-5 h-5" />
                  <span className="hidden sm:inline">My Bookings</span>
                </Link>
                <div className="flex items-center gap-3 pl-4 border-l border-gray-700">
                  <div className="flex flex-col items-end hidden sm:flex">
                    <span className="text-sm font-medium">{user.displayName || user.email?.split('@')[0]}</span>
                    <span className="text-xs text-gray-400 capitalize">{userRole}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-red-500 transition-all"
                    title="Logout"
                  >
                    <LogOut className="w-5 h-5" />
                  </button>
                </div>
              </>
            ) : (
              <Link
                to="/login"
                className="bg-red-600 px-6 py-2 rounded-full font-semibold hover:bg-red-700 transition-colors flex items-center gap-2"
              >
                <User className="w-5 h-5" /> Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
