import { useState, useEffect } from 'react';
import { Calendar, MapPin, ArrowRight, Loader2, IndianRupee } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const LandingPage = () => {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchEvents = async () => {
            try {
                const response = await api.get('/events');
                let eventData = response.data?.events || response.data || [];
                if (!Array.isArray(eventData)) eventData = [];
                
                // Sort by nearest upcoming date
                const sorted = eventData.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
                setEvents(sorted);
            } catch (error) {
                console.error("Error fetching events:", error);
                setEvents([]);
            } finally {
                setLoading(false);
            }
        };
        fetchEvents();
    }, []);

    // Helper functions for categorization
    const getMinPrice = (event) => {
        if (!event.ticketTypes || event.ticketTypes.length === 0) return 0;
        return Math.min(...event.ticketTypes.map(t => Number(t.price) || 0));
    };

    const isFree = (event) => getMinPrice(event) === 0;
    const isPaid = (event) => getMinPrice(event) > 0;

    // Sections logic
    const featuredEvents = events.slice(0, 3);
    const upcomingEvents = events.slice(0, 6);
    const freeEvents = events.filter(isFree).slice(0, 6);
    const paidEvents = events.filter(isPaid).slice(0, 6);

    return (
        <div className="bg-gray-50 min-h-screen">
            {/* Top Hero Section */}
            <section className="bg-gradient-to-b from-indigo-900 to-indigo-800 text-white pt-32 pb-20 px-4 mt-12 relative overflow-hidden">
                <div className="absolute inset-0 bg-mesh opacity-20" />
                <div className="max-w-7xl mx-auto relative z-10 text-center">
                    <h1 className="text-4xl sm:text-6xl font-black mb-6 tracking-tight">
                        Discover & Book Amazing Events
                    </h1>
                    <p className="text-xl sm:text-2xl text-indigo-100 mb-10">
                        Workshops, Concerts, Meetups & More
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link to="/events" className="px-8 py-4 bg-white text-indigo-900 font-bold rounded-xl shadow-lg hover:shadow-xl hover:bg-gray-50 transition-all text-lg">
                            Explore Events
                        </Link>
                        <Link to="/create-event" className="px-8 py-4 bg-indigo-700 text-white font-bold rounded-xl border border-indigo-500 hover:bg-indigo-600 transition-all text-lg">
                            Create Event
                        </Link>
                    </div>
                </div>
            </section>

            {loading ? (
                <div className="flex justify-center py-32">
                    <Loader2 className="animate-spin h-12 w-12 text-indigo-600" />
                </div>
            ) : events.length === 0 ? (
                <div className="max-w-7xl mx-auto py-20 px-4 text-center">
                    <p className="text-gray-500 font-bold text-xl">No events available right now.</p>
                </div>
            ) : (
                <div className="space-y-20 py-16">
                    {/* Featured Events Section */}
                    {featuredEvents.length > 0 && (
                        <EventSection title="Featured Events" events={featuredEvents} />
                    )}

                    {/* Upcoming Events Section */}
                    {upcomingEvents.length > 0 && (
                        <EventSection title="Upcoming Events" events={upcomingEvents} />
                    )}

                    {/* Paid Events Section */}
                    {paidEvents.length > 0 && (
                        <EventSection title="Premium Events" events={paidEvents} />
                    )}

                    {/* Free Events Section */}
                    {freeEvents.length > 0 && (
                        <EventSection title="Free Events" events={freeEvents} />
                    )}
                </div>
            )}
        </div>
    );
};

const EventSection = ({ title, events }) => (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-8">
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">{title}</h2>
            <Link to="/events" className="text-indigo-600 font-bold flex items-center hover:underline">
                View All <ArrowRight className="ml-1 h-4 w-4" />
            </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map(event => (
                <EventCard key={event.id} event={event} />
            ))}
        </div>
    </section>
);

const EventCard = ({ event }) => {
    const minPrice = !event.ticketTypes || event.ticketTypes.length === 0 
        ? 0 
        : Math.min(...event.ticketTypes.map(t => Number(t.price) || 0));
        
    const isFree = minPrice === 0;

    return (
        <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col h-full group">
            <div className="relative aspect-[16/9] overflow-hidden bg-gray-100">
                <img 
                    src={event.bannerUrl || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80"} 
                    alt={event.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 right-3 px-3 py-1 bg-white/90 backdrop-blur-md rounded-md shadow-sm font-bold text-sm">
                    {isFree ? (
                        <span className="text-green-600">FREE</span>
                    ) : (
                        <span className="text-gray-900">₹{minPrice}</span>
                    )}
                </div>
            </div>
            <div className="p-5 flex flex-col flex-grow">
                <h3 className="text-xl font-bold text-gray-900 line-clamp-2 mb-3">{event.title}</h3>
                
                <div className="space-y-2 mb-6">
                    <div className="flex items-center text-sm text-gray-600 font-medium">
                        <Calendar className="h-4 w-4 mr-2 text-indigo-500" />
                        {new Date(event.startDate).toLocaleDateString(undefined, { 
                            weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' 
                        })}
                    </div>
                    <div className="flex items-center text-sm text-gray-600 font-medium">
                        <MapPin className="h-4 w-4 mr-2 text-indigo-500" />
                        <span className="truncate">{event.location || "Online/TBA"}</span>
                    </div>
                </div>

                <div className="mt-auto pt-4 border-t border-gray-100">
                    <Link 
                        to={`/event/${event.id}`} 
                        className="block w-full text-center py-3 bg-indigo-50 text-indigo-700 font-bold rounded-xl hover:bg-indigo-600 hover:text-white transition-colors"
                    >
                        Book Now
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default LandingPage;
