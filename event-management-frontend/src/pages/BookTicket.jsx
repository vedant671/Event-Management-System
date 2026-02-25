import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Calendar, MapPin, CheckCircle, Loader2, AlertCircle } from 'lucide-react';

const BookTicket = () => {
    const { id } = useParams(); // Event ID
    const { currentUser } = useAuth();
    const navigate = useNavigate();

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [bookingId, setBookingId] = useState(null);

    // Booking State
    const [selectedTickets, setSelectedTickets] = useState({}); // { ticketTypeId: quantity }
    const [attendeeDetails, setAttendeeDetails] = useState({
        name: '',
        email: '',
        phone: ''
    });

    useEffect(() => {
        if (currentUser) {
            setAttendeeDetails({
                name: `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim(),
                email: currentUser.email || '',
                phone: currentUser.phone || ''
            });
        }
    }, [currentUser]);

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const response = await api.get(`/events/${id}`);
                const eventData = response.data;
                setEvent(eventData);

                // Initialize selected tickets with 0
                const initialSelection = {};
                eventData.ticketTypes.forEach(t => initialSelection[t.id] = 0);
                setSelectedTickets(initialSelection);
            } catch (err) {
                console.error("Error fetching event:", err);
                setError('Failed to load event details');
            } finally {
                setLoading(false);
            }
        };

        fetchEvent();
    }, [id]);

    const handleQuantityChange = (ticketTypeId, quantity) => {
        setSelectedTickets(prev => ({
            ...prev,
            [ticketTypeId]: Math.max(0, parseInt(quantity) || 0)
        }));
    };

    const calculateTotal = () => {
        if (!event) return 0;
        return event.ticketTypes.reduce((total, ticket) => {
            return total + (ticket.price * (selectedTickets[ticket.id] || 0));
        }, 0);
    };

    const handleBooking = async () => {
        setProcessing(true);
        setError('');

        const totalQuantity = Object.values(selectedTickets).reduce((a, b) => a + b, 0);
        if (totalQuantity === 0) {
            setError('Please select at least one ticket.');
            setProcessing(false);
            return;
        }

        try {
            const items = Object.entries(selectedTickets)
                .filter(([_, qty]) => qty > 0)
                .map(([ticketTypeId, qty]) => ({
                    ticketTypeId,
                    quantity: qty
                }));

            const payload = {
                eventId: id,
                items,
                billingName: attendeeDetails.name,
                billingEmail: attendeeDetails.email,
                billingPhone: attendeeDetails.phone
            };

            const response = await api.post('/orders', payload);
            setBookingId(response.data.orderNumber || response.data.id);
            setSuccess(true);
            window.scrollTo(0, 0);
        } catch (err) {
            console.error("Booking failed: ", err);
            setError(err.response?.data?.message || 'Booking failed. Please try again.');
        } finally {
            setProcessing(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Loader2 className="animate-spin h-8 w-8 text-indigo-600" />
            </div>
        );
    }

    if (success) {
        return (
            <div className="max-w-3xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
                <div className="bg-white shadow rounded-lg p-8 text-center">
                    <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-6">
                        <CheckCircle className="h-10 w-10 text-green-600" />
                    </div>
                    <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Booking Confirmed!</h2>
                    <p className="text-lg text-gray-500 mb-6">
                        Thank you for your purchase. Your booking reference is <span className="font-mono font-bold text-gray-900">{bookingId}</span>.
                    </p>
                    <p className="text-gray-600 mb-8">
                        A confirmation email has been sent to {attendeeDetails.email}.
                    </p>
                    <div className="flex justify-center space-x-4">
                        <Link to="/events" className="inline-flex items-center px-6 py-3 border border-gray-300 shadow-sm text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                            Browse More Events
                        </Link>
                        <Link to="/dashboard" className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700">
                            View My Bookings
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <Link to={`/event/${id}`} className="inline-flex items-center text-indigo-600 hover:text-indigo-500 mb-6">
                &larr; Back to Event
            </Link>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Booking Form */}
                <div className="lg:col-span-2 space-y-8">

                    {/* Ticket Selection */}
                    <div className="bg-white shadow rounded-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                            <h2 className="text-lg font-medium text-gray-900">Select Tickets</h2>
                        </div>
                        <div className="p-6 space-y-6">
                            {event.ticketTypes.map((ticket) => (
                                <div key={ticket.id} className="flex items-center justify-between border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                                    <div>
                                        <h3 className="text-base font-semibold text-gray-900">{ticket.name}</h3>
                                        <p className="text-sm text-gray-500">${ticket.price}</p>
                                    </div>
                                    <div className="flex items-center space-x-3">
                                        <label htmlFor={`ticket-${ticket.id}`} className="sr-only">Quantity</label>
                                        <select
                                            id={`ticket-${ticket.id}`}
                                            value={selectedTickets[ticket.id] || 0}
                                            onChange={(e) => handleQuantityChange(ticket.id, e.target.value)}
                                            className="block w-20 pl-3 pr-8 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                                        >
                                            {[...Array(11).keys()].map(num => (
                                                <option key={num} value={num}>{num}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Attendee Info */}
                    <div className="bg-white shadow rounded-lg overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                            <h2 className="text-lg font-medium text-gray-900">Attendee Details</h2>
                        </div>
                        <div className="p-6 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                            <div className="sm:col-span-3">
                                <label className="block text-sm font-medium text-gray-700">Full Name</label>
                                <div className="mt-1">
                                    <input
                                        type="text"
                                        required
                                        value={attendeeDetails.name}
                                        onChange={(e) => setAttendeeDetails({ ...attendeeDetails, name: e.target.value })}
                                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                    />
                                </div>
                            </div>

                            <div className="sm:col-span-3">
                                <label className="block text-sm font-medium text-gray-700">Email Address</label>
                                <div className="mt-1">
                                    <input
                                        type="email"
                                        required
                                        value={attendeeDetails.email}
                                        onChange={(e) => setAttendeeDetails({ ...attendeeDetails, email: e.target.value })}
                                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                    />
                                </div>
                            </div>

                            <div className="sm:col-span-3">
                                <label className="block text-sm font-medium text-gray-700">Phone Number (Optional)</label>
                                <div className="mt-1">
                                    <input
                                        type="tel"
                                        value={attendeeDetails.phone}
                                        onChange={(e) => setAttendeeDetails({ ...attendeeDetails, phone: e.target.value })}
                                        className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Order Summary */}
                <div className="lg:col-span-1">
                    <div className="bg-white shadow rounded-lg p-6 sticky top-24">
                        <h2 className="text-lg font-medium text-gray-900 mb-4">Order Summary</h2>

                        {/* Event Mini Info */}
                        <div className="mb-6 pb-6 border-b border-gray-200">
                            <h3 className="font-bold text-gray-800 mb-1">{event.title}</h3>
                            <div className="text-sm text-gray-500 space-y-1">
                                <div className="flex items-center">
                                    <Calendar className="h-4 w-4 mr-2" />
                                    {new Date(event.startDate).toLocaleDateString()}
                                </div>
                                <div className="flex items-center">
                                    <MapPin className="h-4 w-4 mr-2" />
                                    {event.location}
                                </div>
                            </div>
                        </div>

                        {/* Selected Tickets List */}
                        <div className="space-y-3 mb-6">
                            {Object.entries(selectedTickets).map(([ticketId, quantity]) => {
                                if (quantity === 0) return null;
                                const ticket = event.ticketTypes.find(t => t.id === Number(ticketId) || t.id === ticketId); // Handle ID type consistency
                                return (
                                    <div key={ticketId} className="flex justify-between text-sm">
                                        <span className="text-gray-600">{quantity} x {ticket?.name}</span>
                                        <span className="font-medium">${(ticket?.price * quantity).toFixed(2)}</span>
                                    </div>
                                );
                            })}
                            {Object.values(selectedTickets).reduce((a, b) => a + b, 0) === 0 && (
                                <p className="text-sm text-gray-400 italic">No tickets selected</p>
                            )}
                        </div>

                        <div className="border-t border-gray-200 pt-4 mb-6">
                            <div className="flex justify-between text-base font-bold text-gray-900">
                                <span>Total</span>
                                <span>${calculateTotal().toFixed(2)}</span>
                            </div>
                        </div>

                        {error && (
                            <div className="mb-4 bg-red-50 text-red-700 p-3 rounded-md text-sm flex items-start">
                                <AlertCircle className="h-5 w-5 mr-2 flex-shrink-0" />
                                {error}
                            </div>
                        )}

                        <button
                            onClick={handleBooking}
                            disabled={processing || Object.values(selectedTickets).reduce((a, b) => a + b, 0) === 0}
                            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {processing ? (
                                <>
                                    <Loader2 className="animate-spin h-5 w-5 mr-2" />
                                    Processing...
                                </>
                            ) : (
                                'Confirm Booking'
                            )}
                        </button>
                        <p className="mt-3 text-xs text-center text-gray-500">
                            By booking, you agree to our Terms of Service.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BookTicket;
