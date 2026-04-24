import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Html5QrcodeScanner } from 'html5-qrcode';
import api from '../api/axios';
import { CheckCircle, XCircle, AlertCircle, Loader2, ArrowLeft, RefreshCw } from 'lucide-react';

const CheckIn = () => {
    const { eventId } = useParams();
    const [scanResult, setScanResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [event, setEvent] = useState(null);

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const response = await api.get(`/events/${eventId}`);
                setEvent(response.data);
            } catch (error) {
                console.error("Error fetching event:", error);
            }
        };
        fetchEvent();

        const scanner = new Html5QrcodeScanner(
            "reader",
            { fps: 10, qrbox: { width: 250, height: 250 } },
            /* verbose= */ false
        );

        scanner.render(onScanSuccess, onScanFailure);

        async function onScanSuccess(decodedText) {
            // Stop scanning to avoid duplicate calls
            // scanner.clear(); 
            handleCheckIn(decodedText);
        }

        function onScanFailure() {
            // console.warn(`Code scan error = ${error}`);
        }

        return () => {
            scanner.clear().catch(error => console.error("Failed to clear scanner", error));
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [eventId]);

    const handleCheckIn = async (qrCode) => {
        if (loading) return;
        setLoading(true);
        try {
            const response = await api.post('/checkin/scan', {
                qrCode,
                eventId,
                deviceInfo: navigator.userAgent,
                scanLocation: 'Mobile Scanner'
            });
            setScanResult({
                success: true,
                message: response.data.message,
                ticket: response.data.ticket
            });
        } catch (error) {
            setScanResult({
                success: false,
                message: error.response?.data?.message || 'Check-in failed'
            });
        } finally {
            setLoading(false);
        }
    };

    const resetScanner = () => {
        setScanResult(null);
    };

    return (
        <div className="bg-gray-50 min-h-screen pt-20 pb-12">
            <div className="max-w-xl mx-auto px-4">
                <div className="mb-8">
                    <Link to="/admin" className="inline-flex items-center text-indigo-600 hover:text-indigo-500 font-medium">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Dashboard
                    </Link>
                    <h1 className="text-2xl font-bold text-gray-900 mt-4">
                        Check-in: {event?.title || 'Loading...'}
                    </h1>
                    <p className="text-gray-500 mt-1">Scan visitor QR codes to validate entry</p>
                </div>

                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                    {!scanResult ? (
                        <div className="p-6 text-center">
                            <div id="reader" className="rounded-lg overflow-hidden border-2 border-dashed border-gray-200"></div>
                            <p className="mt-4 text-sm text-gray-500 italic">
                                Place the QR code within the frame above
                            </p>
                        </div>
                    ) : (
                        <div className="p-8 text-center animate-in fade-in zoom-in duration-300">
                            {scanResult.success ? (
                                <>
                                    <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-green-100 mb-6">
                                        <CheckCircle className="h-10 w-10 text-green-600" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Check-in Successful</h2>
                                    <p className="text-lg text-green-600 font-medium mb-4">{scanResult.message}</p>

                                    {scanResult.ticket && (
                                        <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
                                            <p className="text-sm text-gray-500">Attendee Name</p>
                                            <p className="text-lg font-bold text-gray-900">{scanResult.ticket.holderName}</p>
                                            <div className="mt-2 flex justify-between">
                                                <div>
                                                    <p className="text-xs text-gray-500">Ticket Type</p>
                                                    <p className="text-sm font-medium">{scanResult.ticket.ticketType?.name}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-gray-500">Ticket ID</p>
                                                    <p className="text-sm font-medium">#{scanResult.ticket.ticketNumber}</p>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <>
                                    <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-red-100 mb-6">
                                        <XCircle className="h-10 w-10 text-red-600" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Check-in Failed</h2>
                                    <p className="text-lg text-red-600 font-medium mb-6">{scanResult.message}</p>
                                </>
                            )}

                            <button
                                onClick={resetScanner}
                                className="w-full flex items-center justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 transition-colors"
                            >
                                <RefreshCw className="mr-2 h-5 w-5" />
                                Scan Next Ticket
                            </button>
                        </div>
                    )}
                </div>

                {loading && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                        <div className="bg-white p-6 rounded-lg shadow-xl flex flex-col items-center">
                            <Loader2 className="h-10 w-10 text-indigo-600 animate-spin mb-4" />
                            <p className="font-medium">Validating ticket...</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CheckIn;
