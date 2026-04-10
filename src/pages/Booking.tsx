import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { Navbar } from '../components/Navbar';
import { Armchair, Info, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface Seat {
  id: string;
  isBooked: boolean;
  bookedBy?: string;
}

interface Show {
  id: string;
  movieId: string;
  theater: string;
  time: any;
  price: number;
  seats: Seat[];
}

export const Booking: React.FC = () => {
  const { showId } = useParams<{ showId: string }>();
  const [show, setShow] = useState<Show | null>(null);
  const [movieTitle, setMovieTitle] = useState('');
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingInProgress, setBookingInProgress] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!showId) return;

    const fetchData = async () => {
      try {
        const showSnap = await getDoc(doc(db, 'shows', showId));
        if (showSnap.exists()) {
          const showData = { id: showSnap.id, ...showSnap.data() } as Show;
          setShow(showData);

          const movieSnap = await getDoc(doc(db, 'movies', showData.movieId));
          if (movieSnap.exists()) {
            setMovieTitle(movieSnap.data().title);
          }
        }
      } catch (error) {
        console.error("Error fetching booking data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [showId]);

  const toggleSeat = (seatId: string) => {
    if (selectedSeats.includes(seatId)) {
      setSelectedSeats(selectedSeats.filter(id => id !== seatId));
    } else {
      setSelectedSeats([...selectedSeats, seatId]);
    }
  };

  const handleBooking = async () => {
    if (!show || selectedSeats.length === 0 || !auth.currentUser) return;

    setBookingInProgress(true);
    try {
      // 1. Update seats in the show document
      const updatedSeats = show.seats.map(seat => {
        if (selectedSeats.includes(seat.id)) {
          return { ...seat, isBooked: true, bookedBy: auth.currentUser?.uid };
        }
        return seat;
      });

      await updateDoc(doc(db, 'shows', show.id), {
        seats: updatedSeats
      });

      // 2. Create booking record
      await addDoc(collection(db, 'bookings'), {
        userId: auth.currentUser.uid,
        showId: show.id,
        movieId: show.movieId,
        movieTitle: movieTitle,
        seats: selectedSeats,
        totalPrice: selectedSeats.length * show.price,
        bookingDate: serverTimestamp()
      });

      navigate('/my-bookings');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'bookings');
    } finally {
      setBookingInProgress(false);
    }
  };

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>;
  if (!show) return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Show not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="text-3xl font-bold text-gray-900">{movieTitle}</h2>
                <p className="text-gray-500">{show.theater} • {show.time.toDate().toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Price per seat</p>
                <p className="text-2xl font-bold text-red-600">₹{show.price}</p>
              </div>
            </div>

            {/* Screen Indicator */}
            <div className="mb-16">
              <div className="w-full h-2 bg-gray-200 rounded-full shadow-[0_10px_20px_rgba(0,0,0,0.05)]"></div>
              <p className="text-center text-xs text-gray-400 mt-2 uppercase tracking-widest">Screen this way</p>
            </div>

            {/* Seat Grid */}
            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-4 justify-items-center mb-12">
              {show.seats.map((seat) => (
                <button
                  key={seat.id}
                  disabled={seat.isBooked}
                  onClick={() => toggleSeat(seat.id)}
                  className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center transition-all relative group",
                    seat.isBooked 
                      ? "bg-gray-100 text-gray-300 cursor-not-allowed" 
                      : selectedSeats.includes(seat.id)
                        ? "bg-red-600 text-white shadow-lg scale-110"
                        : "bg-white border-2 border-gray-200 text-gray-600 hover:border-red-500 hover:text-red-500"
                  )}
                >
                  <Armchair className="w-6 h-6" />
                  <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    {seat.id}
                  </span>
                </button>
              ))}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap justify-center gap-8 pt-8 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-white border-2 border-gray-200"></div>
                <span className="text-sm text-gray-600">Available</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-red-600"></div>
                <span className="text-sm text-gray-600">Selected</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-gray-100"></div>
                <span className="text-sm text-gray-600">Booked</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-200 sticky top-24">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Booking Summary</h3>
            
            {selectedSeats.length > 0 ? (
              <div className="space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-gray-500">Selected Seats</p>
                    <p className="font-bold text-gray-900">{selectedSeats.join(', ')}</p>
                  </div>
                  <p className="text-sm font-medium text-gray-900">{selectedSeats.length} Tickets</p>
                </div>
                
                <div className="space-y-2 pt-4 border-t border-gray-100">
                  <div className="flex justify-between text-gray-600">
                    <span>Base Amount</span>
                    <span>₹{selectedSeats.length * show.price}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Convenience Fee</span>
                    <span>₹{selectedSeats.length * 15}</span>
                  </div>
                  <div className="flex justify-between text-xl font-bold text-gray-900 pt-4">
                    <span>Total Payable</span>
                    <span className="text-red-600">₹{selectedSeats.length * (show.price + 15)}</span>
                  </div>
                </div>

                <button
                  onClick={handleBooking}
                  disabled={bookingInProgress}
                  className="w-full bg-red-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-red-700 transition-all shadow-xl shadow-red-200 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {bookingInProgress ? 'Processing...' : <><CheckCircle2 className="w-6 h-6" /> Confirm Booking</>}
                </button>
                
                <p className="text-[10px] text-gray-400 text-center">
                  By clicking confirm, you agree to our Terms & Conditions.
                </p>
              </div>
            ) : (
              <div className="text-center py-8 space-y-4">
                <div className="bg-gray-50 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto text-gray-300">
                  <Armchair className="w-8 h-8" />
                </div>
                <p className="text-gray-500">Please select at least one seat to continue.</p>
              </div>
            )}
          </div>

          <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex gap-4">
            <AlertCircle className="w-6 h-6 text-blue-600 flex-shrink-0" />
            <p className="text-sm text-blue-800">
              Tickets once booked cannot be cancelled or refunded. Please double check your selection.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
