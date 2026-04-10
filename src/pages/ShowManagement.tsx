import React, { useState, useEffect } from 'react';
import { collection, addDoc, onSnapshot, query, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { Plus, Calendar, MapPin, Clock, X } from 'lucide-react';
import { formatDate } from '../lib/utils';

export const ShowManagement: React.FC = () => {
  const [shows, setShows] = useState<any[]>([]);
  const [movies, setMovies] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    movieId: '',
    theater: '',
    date: '',
    time: '',
    price: 250
  });

  useEffect(() => {
    const unsubMovies = onSnapshot(collection(db, 'movies'), (snap) => {
      setMovies(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    const unsubShows = onSnapshot(query(collection(db, 'shows'), orderBy('time', 'desc')), (snap) => {
      setShows(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => { unsubMovies(); unsubShows(); };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const showDateTime = new Date(`${formData.date}T${formData.time}`);
      
      // Generate 40 seats for the show
      const seats = Array.from({ length: 40 }, (_, i) => ({
        id: `${String.fromCharCode(65 + Math.floor(i / 8))}${i % 8 + 1}`,
        isBooked: false
      }));

      await addDoc(collection(db, 'shows'), {
        movieId: formData.movieId,
        theater: formData.theater,
        time: Timestamp.fromDate(showDateTime),
        price: formData.price,
        seats
      });

      setIsModalOpen(false);
      setFormData({ movieId: '', theater: '', date: '', time: '', price: 250 });
    } catch (error) {
      console.error("Error adding show:", error);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Show Scheduling</h1>
          <p className="text-gray-500">Manage screening times and theaters.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-red-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-red-700 transition-all shadow-lg shadow-red-900/20"
        >
          <Plus className="w-5 h-5" /> Schedule Show
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {shows.map((show) => {
          const movie = movies.find(m => m.id === show.movieId);
          return (
            <div key={show.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
              <div className="flex items-start justify-between">
                <div className="bg-red-50 p-3 rounded-2xl">
                  <Calendar className="w-6 h-6 text-red-600" />
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400 uppercase font-bold">Price</p>
                  <p className="text-lg font-bold text-gray-900">₹{show.price}</p>
                </div>
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-lg line-clamp-1">{movie?.title || 'Loading...'}</h3>
                <p className="text-gray-500 text-sm flex items-center gap-1">
                  <MapPin className="w-4 h-4" /> {show.theater}
                </p>
              </div>
              <div className="pt-4 border-t border-gray-50 flex items-center justify-between text-sm">
                <div className="flex items-center gap-1 text-gray-600">
                  <Clock className="w-4 h-4" />
                  {formatDate(show.time.toDate())}
                </div>
                <div className="text-gray-400">
                  {show.seats.filter((s: any) => s.isBooked).length}/40 Booked
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl overflow-hidden">
            <div className="p-8 flex justify-between items-center border-bottom border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900">Schedule New Show</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full"><X className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Select Movie</label>
                  <select 
                    required 
                    value={formData.movieId}
                    onChange={e => setFormData({...formData, movieId: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <option value="">Choose a movie...</option>
                    {movies.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Theater Name</label>
                  <input 
                    type="text" required 
                    value={formData.theater}
                    onChange={e => setFormData({...formData, theater: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-red-500" 
                    placeholder="e.g. IMAX Cinema 1"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Date</label>
                    <input 
                      type="date" required 
                      value={formData.date}
                      onChange={e => setFormData({...formData, date: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-red-500" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Time</label>
                    <input 
                      type="time" required 
                      value={formData.time}
                      onChange={e => setFormData({...formData, time: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-red-500" 
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Ticket Price (₹)</label>
                  <input 
                    type="number" required 
                    value={formData.price}
                    onChange={e => setFormData({...formData, price: parseInt(e.target.value)})}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-red-500" 
                  />
                </div>
              </div>
              <button type="submit" className="w-full bg-red-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-red-700 transition-all">
                Schedule Show
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
