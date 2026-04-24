import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { CheckCircle, Loader2, XCircle, ArrowRight } from 'lucide-react';

const PaymentSuccess = () => {
    const [searchParams] = useSearchParams();
    const [status, setStatus] = useState('verifying'); // verifying, success, error
    const [message, setMessage] = useState('');

    const sessionId = searchParams.get('session_id');

    useEffect(() => {
        const verifyPayment = async () => {
            if (!sessionId) {
                setStatus('error');
                setMessage('Missing payment information. Please contact support.');
                return;
            }

            try {
                const response = await api.post('/payments/verify-session', {
                    sessionId,
                });

                if (response.data.success) {
                    setStatus('success');
                    setMessage('Payment confirmed! Your tickets have been generated.');
                } else {
                    setStatus('error');
                    setMessage('Payment verification failed. Please contact support.');
                }
            } catch (err) {
                console.error('Payment verification error:', err);
                const serverMsg = err.response?.data?.message;
                
                // If order is already completed, treat as success
                if (serverMsg?.includes('already completed')) {
                    setStatus('success');
                    setMessage('Payment already confirmed! Your tickets are ready.');
                } else {
                    setStatus('error');
                    setMessage(serverMsg || 'Payment verification failed. If money was deducted, please contact support.');
                }
            }
        };

        verifyPayment();
    }, [sessionId, orderId]);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
            <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 overflow-hidden">
                {status === 'verifying' && (
                    <div className="p-12 text-center">
                        <Loader2 className="animate-spin h-16 w-16 text-indigo-600 mx-auto mb-6" />
                        <h2 className="text-2xl font-black text-gray-900 mb-2">Verifying Payment</h2>
                        <p className="text-gray-500">Please wait while we confirm your payment...</p>
                    </div>
                )}

                {status === 'success' && (
                    <div className="p-12 text-center">
                        <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-green-50 mb-6 border-4 border-green-100">
                            <CheckCircle className="h-12 w-12 text-green-600" />
                        </div>
                        <h2 className="text-3xl font-black text-gray-900 mb-4 tracking-tight">Payment Successful!</h2>
                        <p className="text-gray-500 mb-8 leading-relaxed">{message}</p>
                        <div className="space-y-3">
                            <Link 
                                to="/my-bookings" 
                                className="w-full flex items-center justify-center py-4 px-6 bg-indigo-600 text-white font-bold rounded-2xl shadow-xl hover:bg-indigo-700 hover:-translate-y-0.5 transition-all"
                            >
                                View My Bookings
                                <ArrowRight className="ml-2 h-5 w-5" />
                            </Link>
                            <Link 
                                to="/events" 
                                className="w-full flex items-center justify-center py-4 px-6 bg-gray-100 text-gray-700 font-bold rounded-2xl hover:bg-gray-200 transition-all"
                            >
                                Browse More Events
                            </Link>
                        </div>
                    </div>
                )}

                {status === 'error' && (
                    <div className="p-12 text-center">
                        <div className="mx-auto flex items-center justify-center h-24 w-24 rounded-full bg-red-50 mb-6 border-4 border-red-100">
                            <XCircle className="h-12 w-12 text-red-500" />
                        </div>
                        <h2 className="text-2xl font-black text-gray-900 mb-4">Payment Issue</h2>
                        <p className="text-gray-500 mb-8 leading-relaxed">{message}</p>
                        <div className="space-y-3">
                            <Link 
                                to="/my-bookings" 
                                className="w-full flex items-center justify-center py-4 px-6 bg-indigo-600 text-white font-bold rounded-2xl shadow-xl hover:bg-indigo-700 transition-all"
                            >
                                Check My Bookings
                            </Link>
                            <Link 
                                to="/events" 
                                className="w-full flex items-center justify-center py-4 px-6 bg-gray-100 text-gray-700 font-bold rounded-2xl hover:bg-gray-200 transition-all"
                            >
                                Return to Events
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PaymentSuccess;
