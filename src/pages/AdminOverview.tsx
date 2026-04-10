import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { Users, Film, Ticket, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';

export const AdminOverview: React.FC = () => {
  const [stats, setStats] = useState({
    users: 0,
    movies: 0,
    bookings: 0,
    revenue: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      const usersSnap = await getDocs(collection(db, 'users'));
      const moviesSnap = await getDocs(collection(db, 'movies'));
      const bookingsSnap = await getDocs(collection(db, 'bookings'));
      
      let revenue = 0;
      bookingsSnap.forEach(doc => {
        revenue += doc.data().totalPrice || 0;
      });

      setStats({
        users: usersSnap.size,
        movies: moviesSnap.size,
        bookings: bookingsSnap.size,
        revenue
      });
    };
    fetchStats();
  }, []);

  const statCards = [
    { label: 'Total Users', value: stats.users, icon: Users, color: 'blue' },
    { label: 'Total Movies', value: stats.movies, icon: Film, color: 'purple' },
    { label: 'Total Bookings', value: stats.bookings, icon: Ticket, color: 'red' },
    { label: 'Total Revenue', value: `₹${stats.revenue}`, icon: TrendingUp, color: 'green' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-500">Welcome back, Admin. Here's what's happening today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100"
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 bg-${stat.color}-50 text-${stat.color}-600`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-6">Recent Activity</h3>
          <div className="space-y-4">
            <p className="text-gray-500 text-sm italic">Activity log coming soon...</p>
          </div>
        </div>
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-6">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            <button className="p-4 bg-gray-50 rounded-2xl text-left hover:bg-gray-100 transition-colors">
              <p className="font-bold text-gray-900">Add Movie</p>
              <p className="text-xs text-gray-500">Create a new listing</p>
            </button>
            <button className="p-4 bg-gray-50 rounded-2xl text-left hover:bg-gray-100 transition-colors">
              <p className="font-bold text-gray-900">New Show</p>
              <p className="text-xs text-gray-500">Schedule a screening</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
