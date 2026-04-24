import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { Calendar, MapPin, Image as ImageIcon, Plus, Trash2, Loader2, CheckCircle } from 'lucide-react';

const EditEvent = () => {
    const { id } = useParams();
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [step, setStep] = useState(1);
    const [error, setError] = useState('');
    const [imageFile, setImageFile] = useState(null);

    // Form State
    const [eventData, setEventData] = useState({
        title: '',
        description: '',
        startDate: '',
        startTime: '',
        location: '',
        category: 'Conference',
        imageUrl: '',
        ticketTypes: []
    });

    useEffect(() => {
        const fetchEvent = async () => {
            if (!id) return;
            try {
                const response = await api.get(`/events/${id}`);
                const data = response.data;

                // Format data for the form
                setEventData({
                    ...data,
                    // Ensure date is YYYY-MM-DD for the input[type=date]
                    startDate: data.startDate?.split('T')[0] || ''
                });
            } catch (err) {
                console.error("Error fetching event:", err);
                setError("Failed to load event.");
            } finally {
                setFetching(false);
            }
        };

        if (currentUser) {
            fetchEvent();
        }
    }, [id, currentUser]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setEventData(prev => ({ ...prev, [name]: value }));
    };

    const handleImageChange = (e) => {
        if (e.target.files[0]) {
            setImageFile(e.target.files[0]);
        }
    };

    // Ticket Management
    const addTicketType = () => {
        setEventData(prev => ({
            ...prev,
            ticketTypes: [
                ...prev.ticketTypes,
                { name: '', price: 0, capacity: 0 }
            ]
        }));
    };

    const updateTicket = (index, field, value) => {
        setEventData(prev => {
            const newTickets = [...prev.ticketTypes];
            newTickets[index] = { ...newTickets[index], [field]: value };
            return { ...prev, ticketTypes: newTickets };
        });
    };

    const removeTicket = (index) => {
        if (eventData.ticketTypes.length === 1) return;
        setEventData(prev => ({
            ...prev,
            ticketTypes: prev.ticketTypes.filter((_, i) => i !== index)
        }));
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError('');

        try {
            if (!currentUser) throw new Error('You must be logged in');
            if (eventData.ticketTypes.length === 0) throw new Error('You must add at least one ticket type');

            const startDate = `${eventData.startDate}T${eventData.startTime || '00:00'}:00Z`;
            const endDate = startDate;

            // Prune fields not in the DTO
            const { startTime: _startTime, id: _eventId, organizerId: _organizerId, createdAt: _createdAt, updatedAt: _updatedAt, organizer: _organizer, category: _category, ticketTypes: _currentTickets, ...prunedEventData } = eventData;

            const eventPayload = {
                ...prunedEventData,
                startDate,
                endDate,
                ticketTypes: eventData.ticketTypes.map(t => ({
                    ...t,
                    price: Number(t.price),
                    capacity: Number(t.capacity)
                }))
            };

            await api.put(`/events/${id}`, eventPayload);
            navigate('/dashboard');
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to update event');
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50">
                <Loader2 className="animate-spin h-8 w-8 text-indigo-600" />
            </div>
        );
    }

    if (error && !eventData.title) {
        return (
            <div className="max-w-4xl mx-auto px-4 py-10">
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                    {error}
                </div>
                <button onClick={() => navigate('/dashboard')} className="mt-4 text-indigo-600 hover:underline">
                    Back to Dashboard
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 py-10 sm:px-6 lg:px-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Edit Event</h1>
                {/* Stepper omitted for edit mode simplicity, or reused? Let's reuse layout but verify step logic works. */}
                {/* Reusing stepper UI from CreateEvent for consistency */}
                <div className="mt-4 flex items-center justify-between relative">
                    <div className="absolute left-0 top-1/2 w-full h-0.5 bg-gray-200 -z-10" />
                    <div className={`flex items-center justify-center w-8 h-8 rounded-full ${step >= 1 ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'} font-bold z-10`}>1</div>
                    <div className={`flex items-center justify-center w-8 h-8 rounded-full ${step >= 2 ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'} font-bold z-10`}>2</div>
                    <div className={`flex items-center justify-center w-8 h-8 rounded-full ${step >= 3 ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'} font-bold z-10`}>3</div>
                </div>
                <div className="flex justify-between mt-2 text-sm text-gray-500 font-medium">
                    <span>Details</span>
                    <span>Tickets</span>
                    <span>Review</span>
                </div>
            </div>

            <div className="bg-white shadow rounded-lg p-6 sm:p-8">
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6 text-sm">
                        {error}
                    </div>
                )}

                {/* Step 1: Event Details */}
                {step === 1 && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label className="block text-sm font-medium text-gray-700">Event Title</label>
                                <input type="text" name="title" required value={eventData.title} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Date</label>
                                <input type="date" name="startDate" required value={eventData.startDate} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Time</label>
                                <input type="time" name="startTime" required value={eventData.startTime} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-sm font-medium text-gray-700">Location</label>
                                <input type="text" name="location" required value={eventData.location} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-sm font-medium text-gray-700">Description</label>
                                <textarea name="description" rows={4} value={eventData.description} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Category</label>
                                <select name="category" value={eventData.category} onChange={handleInputChange} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
                                    <option>Conference</option>
                                    <option>Workshop</option>
                                    <option>Concert</option>
                                    <option>Meetup</option>
                                    <option>party</option>
                                </select>
                            </div>
                            <div className="sm:col-span-2">
                                <label className="block text-sm font-medium text-gray-700">Cover Image</label>
                                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md relative">
                                    <div className="space-y-1 text-center">
                                        {imageFile || eventData.imageUrl ? (
                                            <div className="relative">
                                                <img src={imageFile ? URL.createObjectURL(imageFile) : eventData.imageUrl} alt="Preview" className="mx-auto h-48 object-cover rounded-md" />
                                                <button type="button" onClick={(e) => { e.preventDefault(); setImageFile(null); if (!imageFile) setEventData(prev => ({ ...prev, imageUrl: '' })) }} className="absolute top-0 right-0 -mt-2 -mr-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600">
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        ) : (
                                            <>
                                                <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
                                                <div className="flex text-sm text-gray-600 justify-center">
                                                    <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                                                        <span>Upload a file</span>
                                                        <input id="file-upload" name="file-upload" type="file" accept="image/*" className="sr-only" onChange={handleImageChange} />
                                                    </label>
                                                    <p className="pl-1">or drag and drop</p>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-end pt-5">
                            <button type="button" onClick={() => setStep(2)} disabled={!eventData.title} className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50">
                                Next: Tickets
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 2: Tickets */}
                {step === 2 && (
                    <div className="space-y-6">
                        <div className="bg-gray-50 p-4 rounded-md">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Ticket Types (Edit)</h3>
                            <div className="space-y-4">
                                {eventData.ticketTypes.map((ticket, index) => (
                                    <div key={index} className="flex flex-col sm:flex-row gap-4 items-start sm:items-center bg-white p-4 rounded shadow-sm border border-gray-200">
                                        <div className="flex-1 w-full">
                                            <label className="block text-xs font-medium text-gray-500 mb-1">Ticket Name</label>
                                            <input type="text" value={ticket.name} onChange={(e) => updateTicket(index, 'name', e.target.value)} className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
                                        </div>
                                        <div className="w-full sm:w-32">
                                            <label className="block text-xs font-medium text-gray-500 mb-1">Price (₹)</label>
                                            <input type="number" min="0" value={ticket.price} onChange={(e) => updateTicket(index, 'price', e.target.value)} className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
                                        </div>
                                        <div className="w-full sm:w-32">
                                            <label className="block text-xs font-medium text-gray-500 mb-1">Quantity</label>
                                            <input type="number" min="1" value={ticket.capacity} onChange={(e) => updateTicket(index, 'capacity', e.target.value)} className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
                                        </div>
                                        <button type="button" onClick={() => removeTicket(index)} disabled={eventData.ticketTypes.length === 1} className="mt-6 p-2 text-gray-400 hover:text-red-600 disabled:opacity-30">
                                            <Trash2 className="h-5 w-5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                            <button type="button" onClick={addTicketType} className="mt-4 inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                                <Plus className="-ml-0.5 mr-2 h-4 w-4" />
                                Add Ticket Type
                            </button>
                        </div>
                        <div className="flex justify-between pt-5">
                            <button type="button" onClick={() => setStep(1)} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">Back</button>
                            <button type="button" onClick={() => setStep(3)} className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">Next: Review</button>
                        </div>
                    </div>
                )}

                {/* Step 3: Review */}
                {step === 3 && (
                    <div className="space-y-6">
                        <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                            <h3 className="text-xl font-bold text-gray-900 mb-4">Review Changes: {eventData.title}</h3>
                            {/* Review content same as CreateEvent */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Event Details</h4>
                                    <p className="text-sm text-gray-900">{new Date(eventData.startDate).toLocaleDateString()} • {eventData.startTime}</p>
                                    <p className="text-sm text-gray-900">{eventData.location}</p>
                                </div>
                                <div>
                                    <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Tickets</h4>
                                    <p className="text-sm text-gray-900">{eventData.ticketTypes.length} types</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex justify-between pt-5">
                            <button type="button" onClick={() => setStep(2)} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">Back</button>
                            <button type="button" onClick={handleSubmit} disabled={loading} className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50">
                                {loading ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <CheckCircle className="h-5 w-5 mr-2" />}
                                Save Changes
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default EditEvent;
