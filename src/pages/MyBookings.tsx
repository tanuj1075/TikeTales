import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Navbar } from '../components/Navbar';
import { Ticket, Calendar, MapPin, ChevronRight, Film } from 'lucide-react';
import { motion } from 'motion/react';
import { formatDate } from '../lib/utils';
import { Link } from 'react-router-dom';

interface Booking {
  id: string;
  movieTitle: string;
  seats: string[];
  totalPrice: number;
  bookingDate: any;
  showId: string;
}

export const MyBookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'bookings'),
      where('userId', '==', auth.currentUser.uid),
      orderBy('bookingDate', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const bookingData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
      setBookings(bookingData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="flex items-center gap-4 mb-12">
          <div className="bg-red-600 p-3 rounded-2xl shadow-lg shadow-red-200">
            <Ticket className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Bookings</h1>
            <p className="text-gray-500">View and manage your movie tickets</p>
          </div>
        </div>

        {loading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white h-40 rounded-3xl animate-pulse"></div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white p-16 rounded-3xl text-center border border-dashed border-gray-300">
            <Film className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Bookings Found</h3>
            <p className="text-gray-500 mb-8">You haven't booked any movies yet. Start your cinematic journey today!</p>
            <Link to="/" className="bg-red-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-red-700 transition-all">
              Browse Movies
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking, index) => (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col md:flex-row">
                  <div className="bg-gray-900 p-8 md:w-1/3 flex flex-col justify-center items-center text-center text-white relative">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-4 bg-gray-50 rounded-b-full"></div>
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-4 bg-gray-50 rounded-t-full"></div>
                    
                    <Ticket className="w-12 h-12 text-red-600 mb-4" />
                    <p className="text-xs uppercase tracking-widest text-gray-400 mb-1">Booking ID</p>
                    <p className="font-mono text-sm">{booking.id.slice(0, 8).toUpperCase()}</p>
                  </div>
                  
                  <div className="p-8 flex-grow flex flex-col justify-between">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-1">{booking.movieTitle}</h3>
                        <p className="text-gray-500 flex items-center gap-1 text-sm">
                          <Calendar className="w-4 h-4" />
                          Booked on {formatDate(booking.bookingDate.toDate())}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-400 uppercase tracking-widest">Total Paid</p>
                        <p className="text-xl font-bold text-red-600">₹{booking.totalPrice}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-4 pt-4 border-t border-gray-50">
                      <div className="bg-gray-50 px-4 py-2 rounded-xl">
                        <p className="text-[10px] text-gray-400 uppercase font-bold">Seats</p>
                        <p className="font-bold text-gray-900">{booking.seats.join(', ')}</p>
                      </div>
                      <div className="bg-gray-50 px-4 py-2 rounded-xl">
                        <p className="text-[10px] text-gray-400 uppercase font-bold">Status</p>
                        <p className="font-bold text-green-600">Confirmed</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
