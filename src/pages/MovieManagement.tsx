import React, { useState, useEffect } from 'react';
import { collection, addDoc, onSnapshot, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Plus, Trash2, Edit2, X, Film, Star, Clock } from 'lucide-react';

export const MovieManagement: React.FC = () => {
  const [movies, setMovies] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration: 120,
    posterUrl: '',
    genre: '',
    rating: 8.0
  });

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'movies'), (snapshot) => {
      setMovies(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'movies'), formData);
      setIsModalOpen(false);
      setFormData({ title: '', description: '', duration: 120, posterUrl: '', genre: '', rating: 8.0 });
    } catch (error) {
      console.error("Error adding movie:", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this movie?')) {
      await deleteDoc(doc(db, 'movies', id));
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Movie Management</h1>
          <p className="text-gray-500">Add, edit or remove movies from the catalog.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-red-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:bg-red-700 transition-all shadow-lg shadow-red-900/20"
        >
          <Plus className="w-5 h-5" /> Add Movie
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider">
              <th className="px-8 py-4 font-bold">Movie</th>
              <th className="px-8 py-4 font-bold">Genre</th>
              <th className="px-8 py-4 font-bold">Duration</th>
              <th className="px-8 py-4 font-bold">Rating</th>
              <th className="px-8 py-4 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {movies.map((movie) => (
              <tr key={movie.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-8 py-4">
                  <div className="flex items-center gap-4">
                    <img src={movie.posterUrl} alt="" className="w-12 h-16 object-cover rounded-lg" referrerPolicy="no-referrer" />
                    <span className="font-bold text-gray-900">{movie.title}</span>
                  </div>
                </td>
                <td className="px-8 py-4 text-gray-600">{movie.genre}</td>
                <td className="px-8 py-4 text-gray-600">{movie.duration}m</td>
                <td className="px-8 py-4">
                  <div className="flex items-center gap-1 text-yellow-600 font-bold">
                    <Star className="w-4 h-4 fill-yellow-600" /> {movie.rating}
                  </div>
                </td>
                <td className="px-8 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors"><Edit2 className="w-5 h-5" /></button>
                    <button onClick={() => handleDelete(movie.id)} className="p-2 text-gray-400 hover:text-red-600 transition-colors"><Trash2 className="w-5 h-5" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden">
            <div className="p-8 flex justify-between items-center border-bottom border-gray-100">
              <h2 className="text-2xl font-bold text-gray-900">Add New Movie</h2>
              <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full"><X className="w-6 h-6" /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-2">Movie Title</label>
                  <input 
                    type="text" required 
                    value={formData.title}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-red-500" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Genre</label>
                  <input 
                    type="text" required 
                    value={formData.genre}
                    onChange={e => setFormData({...formData, genre: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-red-500" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Duration (mins)</label>
                  <input 
                    type="number" required 
                    value={formData.duration}
                    onChange={e => setFormData({...formData, duration: parseInt(e.target.value)})}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-red-500" 
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-2">Poster URL</label>
                  <input 
                    type="url" required 
                    value={formData.posterUrl}
                    onChange={e => setFormData({...formData, posterUrl: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-red-500" 
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                  <textarea 
                    required 
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-red-500 h-32"
                  ></textarea>
                </div>
              </div>
              <button type="submit" className="w-full bg-red-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-red-700 transition-all">
                Save Movie
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
