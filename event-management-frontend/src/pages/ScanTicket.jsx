import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { QrCode, CheckCircle2, XCircle, Search, Loader2 } from 'lucide-react';

const ScanTicket = () => {
    const { currentUser } = useAuth();
    
    const [bookingId, setBookingId] = useState('');
    const [status, setStatus] = useState(null); // null, 'success', 'error'
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    // Security check: Only organizers allow
    if (currentUser?.role !== 'organizer') {
        return <Navigate to="/dashboard" replace />;
    }

    const handleVerify = async (e) => {
        e.preventDefault();
        
        if (!bookingId) {
            setStatus('error');
            setMessage('Ticket/Booking ID is required.');
            return;
        }

        setStatus(null);
        setMessage('');
        setLoading(true);

        try {
            const response = await api.post('/verify-ticket', { bookingId });
            setStatus('success');
            // Safely parse nested responses if nested
            setMessage(response.data?.message || 'Valid ticket – Entry allowed');
            setBookingId(''); // clear on success for next scan
        } catch (error) {
            setStatus('error');
            setMessage(error.response?.data?.message || 'Failed to verify ticket.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="w-full max-w-md bg-white rounded-[2rem] shadow-xl border border-gray-100 overflow-hidden">
                <div className="p-8 text-center bg-indigo-600 text-white">
                    <div className="inline-flex items-center justify-center p-3 bg-white/20 rounded-2xl mb-4">
                        <QrCode className="h-8 w-8 text-white" />
                    </div>
                    <h2 className="text-2xl font-black mb-2">Scan & Verify</h2>
                    <p className="text-indigo-100 opacity-90 text-sm">Secure Entry Management</p>
                </div>

                <div className="p-8">
                    {status && (
                        <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 border ${
                            status === 'success' 
                                ? 'bg-green-50 border-green-200 text-green-700' 
                                : 'bg-red-50 border-red-200 text-red-700'
                        }`}>
                            {status === 'success' ? (
                                <CheckCircle2 className="h-6 w-6 flex-shrink-0" />
                            ) : (
                                <XCircle className="h-6 w-6 flex-shrink-0" />
                            )}
                            <p className="font-bold">{message}</p>
                        </div>
                    )}

                    <form onSubmit={handleVerify} className="space-y-6">


                        <div>
                            <label htmlFor="bookingId" className="block text-sm font-bold text-gray-700 mb-2">
                                Ticket ID / Booking QR
                            </label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                                <input
                                    id="bookingId"
                                    type="text"
                                    value={bookingId}
                                    onChange={(e) => setBookingId(e.target.value)}
                                    className="block w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 transition-colors font-mono"
                                    placeholder="Enter Ticket ID..."
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !bookingId}
                            className={`w-full flex items-center justify-center py-4 px-4 rounded-xl text-white font-bold text-lg transition-all ${
                                loading || !bookingId
                                    ? 'bg-gray-300 cursor-not-allowed'
                                    : 'bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200 hover:-translate-y-0.5'
                            }`}
                        >
                            {loading ? (
                                <Loader2 className="animate-spin h-6 w-6" />
                            ) : (
                                'Verify Ticket'
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ScanTicket;
