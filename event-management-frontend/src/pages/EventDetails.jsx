import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { Calendar, MapPin, Clock, User, ArrowLeft, Loader2 } from 'lucide-react';

const EventDetails = () => {
    const { id } = useParams();
    // Removed unused useAuth and useNavigate
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const response = await api.get(`/events/${id}`);
                setEvent(response.data);
            } catch (error) {
                console.error("Error fetching event:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchEvent();
    }, [id]);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Loader2 className="animate-spin h-8 w-8 text-indigo-600" />
            </div>
        );
    }

    if (!event) {
        return (
            <div className="text-center py-20">
                <h2 className="text-2xl font-bold text-gray-900">Event not found</h2>
                <Link to="/events" className="text-indigo-600 hover:text-indigo-500 mt-4 inline-block">
                    Browse all events
                </Link>
            </div>
        );
    }

    return (
        <div className="bg-white min-h-screen pb-12">
            {/* Hero Banner */}
            <div className="relative h-[400px] md:h-[500px] w-full overflow-hidden bg-gray-900 sm:rounded-b-[2rem] shadow-2xl">
                {event.imageUrl && (
                    <img
                        src={event.imageUrl}
                        alt={event.title}
                        className="w-full h-full object-cover opacity-70"
                    />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-900/40 to-transparent" />

                <div className="absolute top-6 left-6 z-20">
                    <Link to="/events" className="inline-flex items-center px-5 py-2.5 rounded-full bg-black/30 backdrop-blur-md text-white border border-white/20 hover:bg-black/50 transition-all text-sm font-bold shadow-lg">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to events
                    </Link>
                </div>

                <div className="absolute bottom-0 left-0 w-full p-8 md:p-16 z-10">
                    <div className="max-w-7xl mx-auto">
                        <div className="flex flex-wrap gap-2 mb-6">
                            <span className="px-4 py-1.5 rounded-full bg-indigo-600 text-white text-xs font-bold uppercase tracking-widest shadow-lg">
                                {event.category}
                            </span>
                            {event.isDemo && (
                                <span className="px-4 py-1.5 rounded-full bg-amber-500 text-white text-xs font-bold uppercase tracking-widest shadow-lg">
                                    Demo Event
                                </span>
                            )}
                        </div>
                        <h1 className="text-4xl md:text-6xl font-black text-white mb-4 leading-tight drop-shadow-md">
                            {event.title}
                        </h1>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-8 mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">About this event</h2>
                            <div className="prose prose-indigo max-w-none text-gray-600 whitespace-pre-line">
                                {event.description}
                            </div>
                        </div>

                        <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-6">Organizer</h2>
                            <div className="flex items-center">
                                <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center">
                                    <User className="h-6 w-6 text-indigo-600" />
                                </div>
                                <div className="ml-4">
                                    <p className="text-lg font-medium text-gray-900">{event.organizer ? `${event.organizer.firstName} ${event.organizer.lastName}` : 'Unknown Organizer'}</p>
                                    <p className="text-sm text-gray-500">Event Host</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar / Ticket Card */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 p-8 sticky top-24 transform transition-all hover:scale-[1.01]">
                            <h3 className="text-xl font-black text-gray-900 mb-8 border-b border-gray-100 pb-4">Event Details</h3>

                            <div className="space-y-6 mb-10">
                                <div className="flex items-start group">
                                    <div className="p-3 bg-indigo-50 rounded-xl mr-4 group-hover:bg-indigo-100 transition-colors">
                                        <Calendar className="h-6 w-6 text-indigo-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Date</p>
                                        <p className="text-gray-900 font-bold text-lg">{new Date(event.startDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                    </div>
                                </div>

                                <div className="flex items-start group">
                                    <div className="p-3 bg-indigo-50 rounded-xl mr-4 group-hover:bg-indigo-100 transition-colors">
                                        <Clock className="h-6 w-6 text-indigo-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Time</p>
                                        <p className="text-gray-900 font-bold text-lg">{event.startTime || 'Check description'}</p>
                                    </div>
                                </div>

                                <div className="flex items-start group">
                                    <div className="p-3 bg-indigo-50 rounded-xl mr-4 group-hover:bg-indigo-100 transition-colors">
                                        <MapPin className="h-6 w-6 text-indigo-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Location</p>
                                        <p className="text-gray-900 font-bold text-lg">{event.location}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 pt-8 border-t border-gray-100">
                                <div className="space-y-3">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Select Ticket</p>
                                    {event.ticketTypes && event.ticketTypes.map(ticket => (
                                        <div key={ticket.id} className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
                                            <span className="text-gray-900 font-bold text-sm">{ticket.name}</span>
                                            <span className="text-indigo-600 font-black text-lg">
                                                {Number(ticket.price) === 0 ? 'FREE' : `₹${ticket.price}`}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <Link
                                    to={`/book/${event.id}`}
                                    className="w-full mt-6 flex justify-center py-4 px-4 border border-transparent rounded-2xl shadow-xl text-lg font-bold text-white bg-indigo-600 hover:bg-indigo-700 hover:shadow-indigo-200 transition-all active:scale-95"
                                >
                                    Get Tickets Now
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EventDetails;
