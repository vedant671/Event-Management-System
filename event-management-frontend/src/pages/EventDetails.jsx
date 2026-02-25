import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Calendar, MapPin, Clock, User, ArrowLeft, Loader2 } from 'lucide-react';

const EventDetails = () => {
    const { id } = useParams();
    const { currentUser } = useAuth();
    const navigate = useNavigate();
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
            <div className="relative h-64 md:h-96 w-full bg-gray-900">
                {event.imageUrl && (
                    <img
                        src={event.imageUrl}
                        alt={event.title}
                        className="w-full h-full object-cover opacity-60"
                    />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent" />

                <div className="absolute top-4 left-4">
                    <Link to="/events" className="inline-flex items-center px-4 py-2 rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-white/30 transition-colors text-sm font-medium">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to events
                    </Link>
                </div>

                <div className="absolute bottom-0 left-0 w-full p-6 md:p-12">
                    <div className="max-w-7xl mx-auto">
                        <span className="px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-bold uppercase tracking-wide mb-4 inline-block">
                            {event.category}
                        </span>
                        <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-4 shadow-sm">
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
                        <div className="bg-white rounded-lg shadow-lg border border-gray-100 p-6 sticky top-24">
                            <h3 className="text-lg font-bold text-gray-900 mb-6">Event Details</h3>

                            <div className="space-y-4 mb-8">
                                <div className="flex items-start">
                                    <Calendar className="h-5 w-5 text-indigo-600 mt-0.5 mr-3" />
                                    <div>
                                        <p className="font-medium text-gray-900">Date</p>
                                        <p className="text-gray-500">{new Date(event.startDate).toLocaleDateString()}</p>
                                    </div>
                                </div>

                                <div className="flex items-start">
                                    <Clock className="h-5 w-5 text-indigo-600 mt-0.5 mr-3" />
                                    <div>
                                        <p className="font-medium text-gray-900">Time</p>
                                        <p className="text-gray-500">{event.startTime}</p>
                                    </div>
                                </div>

                                <div className="flex items-start">
                                    <MapPin className="h-5 w-5 text-indigo-600 mt-0.5 mr-3" />
                                    <div>
                                        <p className="font-medium text-gray-900">Location</p>
                                        <p className="text-gray-500">{event.location}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-gray-200 pt-6">
                                <div className="mb-4">
                                    <p className="text-sm text-gray-500 mb-2">Ticket Prices</p>
                                    {event.ticketTypes && event.ticketTypes.map(ticket => (
                                        <div key={ticket.id} className="flex justify-between items-center mb-1">
                                            <span className="text-gray-900 font-medium">{ticket.name}</span>
                                            <span className="text-indigo-600 font-bold">
                                                {Number(ticket.price) === 0 ? 'Free' : `$${ticket.price}`}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                {event.isDemo ? (
                                    <button
                                        disabled
                                        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-gray-400 cursor-not-allowed"
                                    >
                                        Booking Disabled for Demo
                                    </button>
                                ) : (
                                    <Link
                                        to={`/book-ticket/${event.id}`}
                                        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                                    >
                                        Get Tickets
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EventDetails;
