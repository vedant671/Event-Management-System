import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { Ticket, Calendar, MapPin, QrCode, Loader2, Search, ArrowRight, Download } from 'lucide-react';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

const MyBookings = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchTickets = async () => {
            try {
                const response = await api.get('/users/me/tickets');
                setTickets(response.data);
            } catch (error) {
                console.error('Error fetching tickets:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchTickets();
    }, []);

    const filteredTickets = tickets.filter(t => 
        t.event.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const generateTicketPDF = async (ticket) => {
        try {
            const doc = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4'
            });

            const qrCodeDataUrl = await QRCode.toDataURL(ticket.id, {
                width: 400,
                margin: 2,
                color: {
                    dark: '#000000',
                    light: '#ffffff'
                }
            });

            const eventDate = new Date(ticket.event.startDate);
            const formattedDate = eventDate.toLocaleDateString('en-GB', { 
                day: '2-digit', 
                month: '2-digit', 
                year: 'numeric' 
            });
            const formattedTime = eventDate.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit', 
                hour12: true 
            });

            // Premium Header
            doc.setFillColor(79, 70, 229); // indigo-600
            doc.rect(0, 0, 210, 40, 'F');
            
            doc.setTextColor(255, 255, 255);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(28);
            doc.text('EVENT PASS', 105, 25, { align: 'center' });

            // Event Details
            doc.setTextColor(0, 0, 0);
            doc.setFontSize(22);
            doc.text(ticket.event.title, 20, 55);

            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text('DATE:', 20, 68);
            doc.setFont('helvetica', 'normal');
            doc.text(formattedDate, 40, 68);

            doc.setFont('helvetica', 'bold');
            doc.text('TIME:', 80, 68);
            doc.setFont('helvetica', 'normal');
            doc.text(formattedTime, 100, 68);

            // Perforation simulation
            doc.setDrawColor(200, 200, 200);
            doc.setLineDashPattern([2, 1], 0);
            doc.line(20, 80, 190, 80);
            doc.setLineDashPattern([], 0);

            // Attendee Details
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(12);
            doc.text('NAME:', 20, 95);
            doc.setFont('helvetica', 'normal');
            doc.text(ticket.holderName || 'N/A', 40, 95);

            doc.setFont('helvetica', 'bold');
            doc.text('EMAIL:', 20, 105);
            doc.setFont('helvetica', 'normal');
            doc.text(ticket.holderEmail || 'N/A', 40, 105);

            // Ticket Info
            doc.setFont('helvetica', 'bold');
            doc.text('TICKET TYPE:', 20, 120);
            doc.setFont('helvetica', 'normal');
            doc.text(ticket.ticketType?.name || 'General Admission', 55, 120);

            doc.setFont('helvetica', 'bold');
            doc.text('TICKET NUMBER:', 20, 130);
            doc.setFont('courier', 'bold');
            doc.text(ticket.ticketNumber, 65, 130);

            // QR Code
            doc.addImage(qrCodeDataUrl, 'PNG', 75, 150, 60, 60);
            
            doc.setFont('helvetica', 'italic');
            doc.setFontSize(10);
            doc.setTextColor(150, 150, 150);
            doc.text('Scan this code at the venue entryway', 105, 215, { align: 'center' });

            // Footer
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(79, 70, 229);
            doc.text('Powered by Antigravity Events', 105, 285, { align: 'center' });

            doc.save(`Ticket-${ticket.ticketNumber}.pdf`);
        } catch (err) {
            console.error('PDF Generation failed:', err);
            alert('Failed to generate PDF. Please try again.');
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-white">
                <Loader2 className="animate-spin h-10 w-10 text-indigo-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50/50 pb-20">
            {/* Header Section */}
            <div className="bg-white border-b border-gray-100 pt-32 pb-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                        <div>
                            <h1 className="text-4xl font-black text-gray-900 tracking-tight mb-2">My Bookings</h1>
                            <p className="text-gray-500 font-medium">Manage your event tickets and scannable passes.</p>
                        </div>
                        <div className="relative max-w-md w-full">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input 
                                type="text"
                                placeholder="Search by event name..."
                                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all font-medium"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {filteredTickets.length === 0 ? (
                    <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-gray-200">
                        <div className="mx-auto w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                            <Ticket className="h-10 w-10 text-gray-300" />
                        </div>
                        <h3 className="text-2xl font-black text-gray-900 mb-2">No bookings found</h3>
                        <p className="text-gray-500 font-medium mb-8">You haven't booked any events yet. Ready to explore?</p>
                        <Link to="/events" className="inline-flex items-center px-8 py-4 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-100 transition-all active:scale-95">
                            Browse Events <ArrowRight className="ml-2 h-5 w-5" />
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredTickets.map((ticket) => (
                            <div key={ticket.id} className="bg-white rounded-[2.5rem] overflow-hidden shadow-premium border border-gray-100 flex flex-col group">
                                {/* Ticket Top: Event Info */}
                                <div className="p-8 pb-4">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-black uppercase tracking-widest">
                                            {ticket.ticketType?.name || 'General'}
                                        </div>
                                        <div className={`px-3 py-1 rounded-lg text-xs font-black uppercase tracking-widest ${
                                            ticket.status === 'active' ? 'bg-green-50 text-green-600' : 'bg-gray-50 text-gray-400'
                                        }`}>
                                            {ticket.status}
                                        </div>
                                    </div>
                                    <h3 className="text-2xl font-black text-gray-900 mb-4 leading-tight group-hover:text-indigo-600 transition-colors">
                                        {ticket.event?.title}
                                    </h3>
                                    <div className="space-y-3">
                                        <div className="flex items-center text-gray-500 font-bold text-sm">
                                            <Calendar className="h-4 w-4 mr-2 text-indigo-600" />
                                            {new Date(ticket.event?.startDate).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                                        </div>
                                        <div className="flex items-center text-gray-500 font-bold text-sm">
                                            <MapPin className="h-4 w-4 mr-2 text-indigo-600" />
                                            {ticket.event?.location}
                                        </div>
                                    </div>
                                </div>

                                {/* Perforation Line */}
                                <div className="relative flex items-center px-4">
                                    <div className="absolute left-0 -translate-x-1/2 w-8 h-8 rounded-full bg-gray-50/50 border border-gray-100 shadow-inner z-10" />
                                    <div className="flex-1 border-t-2 border-dashed border-gray-100 mx-4" />
                                    <div className="absolute right-0 translate-x-1/2 w-8 h-8 rounded-full bg-gray-50/50 border border-gray-100 shadow-inner z-10" />
                                </div>

                                {/* Ticket Bottom: QR & Actions */}
                                <div className="p-8 pt-4 flex-1 flex flex-col justify-between">
                                    <div className="flex items-center justify-between gap-6 mb-8">
                                        <div>
                                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-1">Ticket Number</p>
                                            <p className="text-sm font-mono font-bold text-gray-900 truncate max-w-[120px]">{ticket.ticketNumber}</p>
                                        </div>
                                        <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:scale-110 transition-transform cursor-pointer">
                                            <QrCode className="h-12 w-12 text-gray-900" />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button 
                                            onClick={() => generateTicketPDF(ticket)}
                                            className="flex items-center justify-center py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-100 transition-all"
                                        >
                                            <Download className="h-4 w-4 mr-2" />
                                            PDF
                                        </button>
                                        <Link to={`/event/${ticket.eventId}`} className="flex items-center justify-center py-3 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all">
                                            Event Page
                                        </Link>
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

export default MyBookings;
