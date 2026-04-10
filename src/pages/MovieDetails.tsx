import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc, collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { Navbar } from '../components/Navbar';
import { Star, Clock, Calendar, MapPin, ChevronRight, Info } from 'lucide-react';
import { motion } from 'motion/react';
import { formatDate } from '../lib/utils';

interface Movie {
  id: string;
  title: string;
  description: string;
  posterUrl: string;
  duration: number;
  rating: number;
  genre: string;
}

interface Show {
  id: string;
  theater: string;
  time: any;
  price: number;
}

export const MovieDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [shows, setShows] = useState<Show[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchMovie = async () => {
      const docRef = doc(db, 'movies', id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setMovie({ id: docSnap.id, ...docSnap.data() } as Movie);
      }
    };

    const q = query(collection(db, 'shows'), where('movieId', '==', id));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const showData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Show));
      setShows(showData);
      setLoading(false);
    });

    fetchMovie();
    return () => unsubscribe();
  }, [id]);

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>;
  if (!movie) return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Movie not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Navbar />
      
      {/* Backdrop Section */}
      <div className="relative h-[500px] w-full bg-gray-900">
        <img 
          src={movie.posterUrl} 
          alt={movie.title} 
          className="w-full h-full object-cover opacity-30 blur-sm"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-gray-50 via-transparent to-transparent"></div>
        
        <div className="absolute bottom-0 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 pb-12 flex flex-col md:flex-row gap-8 items-end">
          <motion.div 
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="w-64 h-96 rounded-2xl overflow-hidden shadow-2xl border-4 border-white flex-shrink-0 hidden md:block"
          >
            <img src={movie.posterUrl} alt={movie.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          </motion.div>
          
          <div className="flex-grow">
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 mb-4">{movie.title}</h1>
              <div className="flex flex-wrap items-center gap-4 text-gray-700 font-medium">
                <div className="flex items-center gap-1 bg-white/80 backdrop-blur px-3 py-1 rounded-full shadow-sm">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  {movie.rating}/10
                </div>
                <div className="flex items-center gap-1 bg-white/80 backdrop-blur px-3 py-1 rounded-full shadow-sm">
                  <Clock className="w-4 h-4 text-gray-500" />
                  {movie.duration}m
                </div>
                <div className="bg-white/80 backdrop-blur px-3 py-1 rounded-full shadow-sm">
                  {movie.genre}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Info className="w-6 h-6 text-red-600" /> About the Movie
            </h2>
            <p className="text-gray-600 leading-relaxed text-lg">
              {movie.description}
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Calendar className="w-6 h-6 text-red-600" /> Available Shows
            </h2>
            
            {shows.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl text-center border border-gray-200">
                <p className="text-gray-500">No shows available for this movie yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {shows.map((show) => (
                  <Link 
                    key={show.id} 
                    to={`/book/${show.id}`}
                    className="block bg-white p-6 rounded-2xl border border-gray-200 hover:border-red-500 hover:shadow-md transition-all group"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="bg-red-50 p-3 rounded-xl">
                          <MapPin className="w-6 h-6 text-red-600" />
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 text-lg">{show.theater}</h4>
                          <p className="text-gray-500 flex items-center gap-1">
                            {formatDate(show.time.toDate())}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <p className="text-sm text-gray-500">Starting from</p>
                          <p className="text-xl font-bold text-gray-900">₹{show.price}</p>
                        </div>
                        <div className="bg-red-600 text-white p-2 rounded-full group-hover:translate-x-1 transition-transform">
                          <ChevronRight className="w-6 h-6" />
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="space-y-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 sticky top-24">
            <h3 className="font-bold text-gray-900 mb-4">Offers & Promotions</h3>
            <div className="space-y-4">
              <div className="p-4 bg-yellow-50 border border-yellow-100 rounded-xl">
                <p className="text-sm font-bold text-yellow-800">CINEPASS10</p>
                <p className="text-xs text-yellow-700">Get 10% off on your first booking!</p>
              </div>
              <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl">
                <p className="text-sm font-bold text-blue-800">Weekend Special</p>
                <p className="text-xs text-blue-700">Buy 2 get 1 free on popcorn combos.</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
