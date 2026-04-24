import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Calendar, Trash2, CheckCircle, XCircle, Loader2, User, Search, Filter } from 'lucide-react';

const Admin = () => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [users, setUsers] = useState([]);
    const [usersLoading, setUsersLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');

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

            try {
                const usersResponse = await api.get('/users?limit=100');
                setUsers(usersResponse.data.users || []);
            } catch (error) {
                console.error("Error fetching users:", error);
            } finally {
                setUsersLoading(false);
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
    };

    const filteredUsers = users.filter(user => {
        const fullName = `${user.firstName || ''} ${user.lastName || ''}`.toLowerCase();
        const matchesSearch = fullName.includes(searchQuery.toLowerCase()) || 
                              user.email.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesRole = roleFilter === 'all' || user.role === roleFilter;
        return matchesSearch && matchesRole;
    });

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
                <div className="px-4 py-5 sm:px-6 border-b border-gray-200 flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
                    <div>
                        <h3 className="text-lg leading-6 font-medium text-gray-900">Registered Users</h3>
                        <p className="mt-1 max-w-2xl text-sm text-gray-500">List of all registered users on the platform.</p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <span className="inline-flex items-center px-3 py-0.5 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800">
                            {users.length} Total
                        </span>
                    </div>
                </div>

                <div className="px-4 py-4 border-b border-gray-200 bg-gray-50 flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0 sm:space-x-4">
                    <div className="relative w-full sm:w-1/2">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        />
                    </div>
                    <div className="relative w-full sm:w-auto">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Filter className="h-5 w-5 text-gray-400" />
                        </div>
                        <select
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                            className="block w-full pl-10 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                        >
                            <option value="all">All Roles</option>
                            <option value="user">User</option>
                            <option value="organizer">Organizer</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                </div>

                {usersLoading ? (
                    <div className="p-8 flex justify-center">
                        <Loader2 className="animate-spin h-8 w-8 text-indigo-600" />
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined Date</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredUsers.map((user) => (
                                    <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-10 w-10 bg-indigo-100 rounded-full flex items-center justify-center">
                                                    <User className="h-5 w-5 text-indigo-600" />
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">{user.firstName} {user.lastName}</div>
                                                    <div className="text-sm text-gray-500">{user.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                user.role === 'admin' ? 'bg-red-100 text-red-800' :
                                                user.role === 'organizer' ? 'bg-blue-100 text-blue-800' :
                                                'bg-green-100 text-green-800'
                                            }`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(user.createdAt).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                                {filteredUsers.length === 0 && (
                                    <tr>
                                        <td colSpan="3" className="px-6 py-8 text-center text-gray-500">
                                            No users found matching the criteria.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Admin;
