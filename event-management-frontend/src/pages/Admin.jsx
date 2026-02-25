import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Calendar, Trash2, CheckCircle, XCircle, Loader2 } from 'lucide-react';

const Admin = () => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [users, setUsers] = useState([]); // Placeholder for user management

    useEffect(() => {
        if (!currentUser) {
            navigate('/login');
            return;
        }

        const fetchData = async () => {
            try {
                // Fetch all events (In a real app, this might need admin role)
                const response = await api.get('/events');
                setEvents(response.data.events || []);
            } catch (error) {
                console.error("Error fetching admin data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [currentUser, navigate]);

    const handleDeleteEvent = async (eventId) => {
        if (window.confirm('Are you sure you want to delete this event? This cannot be undone.')) {
            try {
                await api.delete(`/events/${eventId}`);
                setEvents(events.filter(event => event.id !== eventId));
            } catch (error) {
                console.error("Error deleting event:", error);
                alert("Failed to delete event");
            }
        }
    };

    const toggleEventStatus = async (event) => {
        const newStatus = event.status === 'published' ? 'draft' : 'published';
        try {
            await api.put(`/events/${event.id}`, { status: newStatus });
            setEvents(events.map(e => e.id === event.id ? { ...e, status: newStatus } : e));
        } catch (error) {
            console.error("Error updating status:", error);
        }
    }

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Loader2 className="animate-spin h-8 w-8 text-indigo-600" />
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Panel</h1>

            <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-8">
                <div className="px-4 py-5 sm:px-6 border-b border-gray-200 flex justify-between items-center">
                    <div>
                        <h3 className="text-lg leading-6 font-medium text-gray-900">Manage Events</h3>
                        <p className="mt-1 max-w-2xl text-sm text-gray-500">View and manage all events on the platform.</p>
                    </div>
                    <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800">
                        {events.length} Events
                    </span>
                </div>
                <div className="overflow-x-auto">
                    <ul className="divide-y divide-gray-200 min-w-[600px] md:min-w-0">
                        {events.map((event) => (
                            <li key={event.id} className="px-4 py-4 sm:px-6 hover:bg-gray-50 transition-colors">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center min-w-0">
                                        <div className="flex-shrink-0 h-12 w-12 bg-gray-200 rounded-md flex items-center justify-center overflow-hidden">
                                            {event.imageUrl ? (
                                                <img src={event.imageUrl} alt="" className="h-full w-full object-cover" />
                                            ) : (
                                                <Calendar className="h-6 w-6 text-gray-400" />
                                            )}
                                        </div>
                                        <div className="ml-4 truncate">
                                            <p className="text-sm font-medium text-indigo-600 truncate">{event.title}</p>
                                            <p className="text-sm text-gray-500 truncate">
                                                by {event.organizer ? `${event.organizer.firstName} ${event.organizer.lastName}` : 'Unknown'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-4">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${event.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {event.status || 'draft'}
                                        </span>

                                        <button
                                            onClick={() => toggleEventStatus(event)}
                                            className="text-gray-400 hover:text-indigo-600"
                                            title={event.status === 'published' ? "Unpublish" : "Publish"}
                                        >
                                            {event.status === 'published' ? <XCircle className="h-5 w-5" /> : <CheckCircle className="h-5 w-5" />}
                                        </button>

                                        <button
                                            onClick={() => handleDeleteEvent(event.id)}
                                            className="text-gray-400 hover:text-red-600"
                                            title="Delete Event"
                                        >
                                            <Trash2 className="h-5 w-5" />
                                        </button>
                                    </div>
                                </div>
                            </li>
                        ))}
                        {events.length === 0 && (
                            <li className="px-4 py-8 text-center text-gray-500">
                                No events found.
                            </li>
                        )}
                    </ul>
                </div>
            </div>

            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Registered Users</h3>
                    <p className="mt-1 max-w-2xl text-sm text-gray-500">List of all registered users (Placeholder).</p>
                </div>
                <div className="p-6 text-center text-gray-500 italic">
                    User management coming soon...
                </div>
            </div>
        </div>
    );
};

export default Admin;
