import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Calendar, Users, DollarSign, Plus, Edit2, Trash2, Loader2 } from 'lucide-react';

const Dashboard = () => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalEvents: 0,
        totalTickets: 0,
        revenue: 0
    });

    useEffect(() => {
        if (!currentUser) {
            navigate('/login');
            return;
        }

        const fetchEvents = async () => {
            try {
                const response = await api.get('/events/my-events');
                const eventsList = response.data;
                setEvents(eventsList);

                // Calculate aggregated stats
                const totalTickets = eventsList.reduce((acc, curr) => acc + (curr.currentAttendees || 0), 0); // Using currentAttendees as a proxy for now or tickets count
                const earnings = eventsList.reduce((acc, curr) => acc + Number(curr.organizerEarnings || 0), 0);

                setStats({
                    totalEvents: eventsList.length,
                    totalTickets: eventsList.reduce((acc, curr) => acc + (curr.tickets?.length || 0), 0),
                    revenue: earnings
                });
            } catch (error) {
                console.error('Error fetching events:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchEvents();

        // Live Sync: Poll every 10 seconds for attendee updates
        const interval = setInterval(fetchEvents, 10000);
        return () => clearInterval(interval);
    }, [currentUser, navigate]);

    const handleDelete = async (eventId) => {
        if (window.confirm('Are you sure you want to delete this event?')) {
            try {
                await api.delete(`/events/${eventId}`);
                setEvents(events.filter(event => event.id !== eventId));
                setStats(prev => ({ ...prev, totalEvents: prev.totalEvents - 1 }));
            } catch (error) {
                console.error('Error deleting event:', error);
            }
        }
    };

    const handlePublish = async (eventId) => {
        try {
            await api.post(`/events/${eventId}/publish`);
            setEvents(events.map(event =>
                event.id === eventId ? { ...event, status: 'published' } : event
            ));
        } catch (error) {
            console.error('Error publishing event:', error);
            alert(error.response?.data?.message || 'Failed to publish event');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Loader2 className="animate-spin h-8 w-8 text-indigo-600" />
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Welcome back, {currentUser.firstName || currentUser.email}
                    </p>
                </div>
                <div className="mt-4 md:mt-0">
                    <Link
                        to="/create-event"
                        className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                    >
                        <Plus className="-ml-1 mr-2 h-5 w-5" />
                        Create Event
                    </Link>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 mb-10">
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <Calendar className="h-6 w-6 text-gray-400" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 truncate">Total Events</dt>
                                    <dd className="text-lg font-medium text-gray-900">{stats.totalEvents}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <Users className="h-6 w-6 text-gray-400" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 truncate">Tickets Sold</dt>
                                    <dd className="text-lg font-medium text-gray-900">{stats.totalTickets}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <DollarSign className="h-6 w-6 text-gray-400" />
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 truncate">Total Earnings</dt>
                                    <dd className="flex items-center justify-between">
                                        <span className="text-lg font-medium text-gray-900">${stats.revenue.toLocaleString()}</span>
                                        <button className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded hover:bg-indigo-100 transition-colors">
                                            Request Payout
                                        </button>
                                    </dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Events List */}
            <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">Your Events</h3>
                </div>
                <ul className="divide-y divide-gray-200">
                    {events.length === 0 ? (
                        <li className="px-4 py-12 text-center">
                            <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                            <h3 className="mt-2 text-sm font-medium text-gray-900">No events</h3>
                            <p className="mt-1 text-sm text-gray-500">Get started by creating a new event.</p>
                            <div className="mt-6">
                                <Link
                                    to="/create-event"
                                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                                >
                                    <Plus className="-ml-1 mr-2 h-5 w-5" />
                                    Create Event
                                </Link>
                            </div>
                        </li>
                    ) : (
                        events.map((event) => (
                            <li key={event.id}>
                                <div className="px-4 py-4 sm:px-6">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-10 w-10 bg-indigo-100 rounded-md flex items-center justify-center">
                                                <Calendar className="h-6 w-6 text-indigo-600" />
                                            </div>
                                            <div className="ml-4">
                                                <p className="text-sm font-medium text-indigo-600 truncate">{event.title}</p>
                                                <p className="text-sm text-gray-500">
                                                    {new Date(event.startDate).toLocaleDateString()} • {event.location}
                                                </p>
                                                <div className="mt-1">
                                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${event.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                                        }`}>
                                                        {event.status.toUpperCase()}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center space-x-4">
                                            <div className="hidden sm:flex flex-col items-end">
                                                <p className="text-sm font-bold text-indigo-600">
                                                    {event.currentAttendees || 0} Checked In
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    ${Number(event.organizerEarnings || 0).toLocaleString()} earned
                                                </p>
                                            </div>
                                            <div className="flex space-x-2">
                                                {event.status === 'published' && (
                                                    <Link
                                                        to={`/check-in/${event.id}`}
                                                        className="inline-flex items-center px-2.5 py-1.5 border border-indigo-600 text-xs font-medium rounded text-indigo-600 bg-white hover:bg-indigo-50"
                                                    >
                                                        Scan / Check-in
                                                    </Link>
                                                )}
                                                {event.status === 'draft' && (
                                                    <button
                                                        onClick={() => handlePublish(event.id)}
                                                        className="inline-flex items-center px-2.5 py-1.5 border border-transparent text-xs font-medium rounded text-indigo-700 bg-indigo-100 hover:bg-indigo-200"
                                                    >
                                                        Publish
                                                    </button>
                                                )}
                                                <Link
                                                    to={`/manage-event/${event.id}`}
                                                    className="p-2 text-gray-400 hover:text-indigo-600"
                                                >
                                                    <Edit2 className="h-5 w-5" />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(event.id)}
                                                    className="p-2 text-gray-400 hover:text-red-600"
                                                >
                                                    <Trash2 className="h-5 w-5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </li>
                        ))
                    )}
                </ul>
            </div>
        </div>
    );
};

export default Dashboard;
