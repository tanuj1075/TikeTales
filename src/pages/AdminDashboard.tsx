import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Film, Calendar, Ticket, Users, Plus, LogOut } from 'lucide-react';
import { auth } from '../firebase';
import { AdminOverview } from './AdminOverview';
import { MovieManagement } from './MovieManagement';
import { ShowManagement } from './ShowManagement';
import { BookingManagement } from './BookingManagement';
import { cn } from '../lib/utils';

export const AdminDashboard: React.FC = () => {
  const location = useLocation();
  
  const navItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Overview' },
    { path: '/admin/movies', icon: Film, label: 'Movies' },
    { path: '/admin/shows', icon: Calendar, label: 'Shows' },
    { path: '/admin/bookings', icon: Ticket, label: 'Bookings' },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white flex flex-col fixed h-full z-30">
        <div className="p-6">
          <Link to="/" className="flex items-center gap-2 group">
            <Film className="w-8 h-8 text-red-600" />
            <span className="text-xl font-bold tracking-tighter">CINE<span className="text-red-600">PASS</span> <span className="text-[10px] bg-red-600 px-1 rounded ml-1">ADMIN</span></span>
          </Link>
        </div>

        <nav className="flex-grow px-4 space-y-2 mt-4">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
                location.pathname === item.path 
                  ? "bg-red-600 text-white shadow-lg shadow-red-900/20" 
                  : "text-gray-400 hover:bg-gray-800 hover:text-white"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-800">
          <button 
            onClick={() => auth.signOut()}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-gray-400 hover:bg-red-900/20 hover:text-red-500 transition-all"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow ml-64 p-8">
        <Routes>
          <Route index element={<AdminOverview />} />
          <Route path="movies" element={<MovieManagement />} />
          <Route path="shows" element={<ShowManagement />} />
          <Route path="bookings" element={<BookingManagement />} />
        </Routes>
      </main>
    </div>
  );
};
