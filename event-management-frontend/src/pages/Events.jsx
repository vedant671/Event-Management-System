import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Ticket, Sparkles, Loader2, AlertCircle } from 'lucide-react';
import api from '../api/axios';

const Events = () => {
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const response = await api.get('/events');
                setEvents(response.data.events || []);
            } catch (err) {
                console.error("Failed to fetch events:", err);
                setError("Failed to load events. Please try again later.");
            } finally {
                setLoading(false);
            }
        };
        fetchEvents();
    }, []);

    const handleBooking = (event) => {

        // PART 1: Use /book/${event.id} consistently
        navigate(`/book/${event.id}`);
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-indigo-600 py-16 px-4 mb-12 relative overflow-hidden">
                <div className="absolute top-0 right-0 opacity-10 animate-pulse">
                    <Sparkles size={400} className="text-white" />
                </div>
                <div className="max-w-7xl mx-auto text-center relative z-10">
                    <h1 className="text-4xl md:text-6xl font-black text-white mb-6">
                        Discover <span className="text-indigo-200">Events</span>
                    </h1>
                    <p className="text-xl text-indigo-100 max-w-2xl mx-auto">
                        Explore our static library of events for testing and booking.
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20">
                        <Loader2 className="animate-spin h-12 w-12 text-indigo-600 mb-4" />
                        <p className="text-gray-500 font-bold animate-pulse uppercase tracking-widest text-sm">Discovering Events...</p>
                    </div>
                ) : error ? (
                    <div className="bg-red-50 border border-red-100 rounded-3xl p-12 text-center max-w-2xl mx-auto">
                        <AlertCircle className="h-16 w-16 text-red-600 mx-auto mb-6" />
                        <h2 className="text-2xl font-black text-gray-900 mb-4 uppercase tracking-tight">{error}</h2>
                        <button 
                            onClick={() => window.location.reload()}
                            className="bg-red-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-red-700 transition-colors"
                        >
                            Retry Now
                        </button>
                    </div>
                ) : events.length === 0 ? (
                    <div className="text-center py-32 bg-white rounded-[3rem] border border-dashed border-gray-200">
                        <Sparkles className="h-20 w-20 text-gray-200 mx-auto mb-8" />
                        <h2 className="text-3xl font-black text-gray-900 mb-4 uppercase tracking-tight">No Events Found</h2>
                        <p className="text-gray-500 mb-10 max-w-xs mx-auto font-medium">Be the first to create an amazing event on our platform!</p>
                        <button 
                            onClick={() => navigate('/create-event')}
                            className="bg-indigo-600 text-white px-10 py-4 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-indigo-100 hover:shadow-indigo-200 active:scale-95 transition-all"
                        >
                            Host an Event
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {events.map((event) => (
                            <div key={event.id} className="bg-white rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col border border-gray-100 p-8">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="p-3 bg-indigo-50 rounded-2xl">
                                        <Ticket className="h-8 w-8 text-indigo-600" />
                                    </div>
                                    <div className={`px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-widest ${event.isFree ? 'bg-emerald-100 text-emerald-700' : 'bg-indigo-100 text-indigo-700'}`}>
                                        {event.isFree ? "FREE" : `₹${event.price || 0}`}
                                    </div>
                                </div>

                                <h3 className="text-2xl font-black text-gray-900 mb-3 uppercase tracking-tight truncate">{event.title}</h3>
                                <p className="text-gray-500 text-sm mb-6 leading-relaxed flex-grow line-clamp-3">
                                    {event.description}
                                </p>

                                <div className="space-y-3 mb-8">
                                    <div className="flex items-center text-sm font-bold text-gray-600">
                                        <Calendar className="mr-3 h-5 w-5 text-indigo-500" />
                                        {new Date(event.startDate).toLocaleDateString(undefined, { dateStyle: 'long' })}
                                    </div>
                                    <div className="flex items-center text-sm font-bold text-gray-600">
                                        <MapPin className="mr-3 h-5 w-5 text-rose-500" />
                                        {event.venueName || event.location || 'Location TBA'}
                                    </div>
                                </div>

                                <button 
                                    onClick={() => handleBooking(event)}
                                    className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all duration-300 transform active:scale-95 flex items-center justify-center shadow-lg
                                        ${event.isFree 
                                            ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-200' 
                                            : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200'
                                        }`}
                                >
                                    Book Now
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Events;
