import React, { useEffect, useState } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { Ticket, User, Calendar, CreditCard } from 'lucide-react';
import { formatDate } from '../lib/utils';

export const BookingManagement: React.FC = () => {
  const [bookings, setBookings] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'bookings'), orderBy('bookingDate', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setBookings(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Booking Management</h1>
        <p className="text-gray-500">Monitor all ticket sales and customer bookings.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider">
              <th className="px-8 py-4 font-bold">Booking ID</th>
              <th className="px-8 py-4 font-bold">User UID</th>
              <th className="px-8 py-4 font-bold">Movie</th>
              <th className="px-8 py-4 font-bold">Seats</th>
              <th className="px-8 py-4 font-bold">Total</th>
              <th className="px-8 py-4 font-bold">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {bookings.map((booking) => (
              <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-8 py-4 font-mono text-xs text-gray-500">{booking.id.slice(0, 8).toUpperCase()}</td>
                <td className="px-8 py-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <User className="w-4 h-4" /> {booking.userId.slice(0, 8)}...
                  </div>
                </td>
                <td className="px-8 py-4 font-bold text-gray-900">{booking.movieTitle}</td>
                <td className="px-8 py-4">
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Ticket className="w-4 h-4" /> {booking.seats.join(', ')}
                  </div>
                </td>
                <td className="px-8 py-4 font-bold text-red-600">₹{booking.totalPrice}</td>
                <td className="px-8 py-4 text-sm text-gray-500">
                  {formatDate(booking.bookingDate.toDate())}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {bookings.length === 0 && (
          <div className="p-20 text-center text-gray-400">
            No bookings found in the system.
          </div>
        )}
      </div>
    </div>
  );
};
