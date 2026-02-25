import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Calendar, MapPin, Loader2, ArrowRight } from 'lucide-react';

const DemoEvents = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDemoEvents = async () => {
            try {
                // Fetch events where isDemo=true (if we had filter)
                // For now, fetch all and filter client side or use a specific endpoint if exists
                const response = await api.get('/events');
                // The backend findAll by default filter published.
                // We'll filter for isDemo if it exists in data
                setEvents(response.data.events.filter(e => e.isDemo));
            } catch (error) {
                console.error("Error fetching demo events:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDemoEvents();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen pt-20">
                <Loader2 className="animate-spin h-8 w-8 text-indigo-600" />
            </div>
        );
    }

    return (
        <div className="bg-gray-50 min-h-screen pt-24 pb-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">
                        Demo Events
                    </h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Explore how events look on our platform. Ticket booking is disabled for these demonstrations.
                    </p>
                </div>

                {events.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
                        <p className="text-gray-500 text-lg">No demo events available at the moment.</p>
                        <p className="text-sm text-gray-400 mt-2">Check back later or contact support.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {events.map((event) => (
                            <div key={event.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                                <div className="h-48 bg-gray-200 relative">
                                    {event.bannerUrl ? (
                                        <img src={event.bannerUrl} alt={event.title} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-indigo-50">
                                            <Calendar className="h-12 w-12 text-indigo-200" />
                                        </div>
                                    )}
                                    <div className="absolute top-4 right-4">
                                        <span className="px-3 py-1 bg-indigo-600 text-white text-xs font-bold rounded-full uppercase tracking-wider">
                                            Demo
                                        </span>
                                    </div>
                                </div>

                                <div className="p-6">
                                    <h3 className="text-xl font-bold text-gray-900 mb-2 truncate">{event.title}</h3>
                                    <div className="space-y-2 mb-6">
                                        <div className="flex items-center text-gray-500 text-sm">
                                            <Calendar className="h-4 w-4 mr-2" />
                                            {new Date(event.startDate).toLocaleDateString()}
                                        </div>
                                        <div className="flex items-center text-gray-500 text-sm">
                                            <MapPin className="h-4 w-4 mr-2" />
                                            {event.venueName}, {event.location}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-50">
                                        <Link
                                            to={`/events/${event.id}`}
                                            className="text-indigo-600 font-semibold flex items-center text-sm hover:translate-x-1 transition-transform"
                                        >
                                            View Details <ArrowRight className="ml-1 h-4 w-4" />
                                        </Link>
                                        <span className="text-gray-400 text-xs font-medium italic">Booking Disabled</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default DemoEvents;
