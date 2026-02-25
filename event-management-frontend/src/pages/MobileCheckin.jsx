import React from 'react';
import { Smartphone, Scan, UserCheck, ShieldCheck, Zap, Globe, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const MobileCheckin = () => {
    const steps = [
        { title: 'Digital Tickets', description: 'Attendees receive QR codes instantly via email.', icon: <Zap className="h-6 w-6" /> },
        { title: 'Quick Scan', description: 'Use any mobile device to scan tickets at the door.', icon: <Scan className="h-6 w-6" /> },
        { title: 'Live Sync', description: 'Check-in data syncs across all devices instantly.', icon: <Globe className="h-6 w-6" /> }
    ];

    return (
        <div className="bg-gray-900 text-white min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
                <div className="text-center mb-20">
                    <div className="inline-flex items-center justify-center p-3 bg-indigo-500/20 rounded-2xl mb-6">
                        <Smartphone className="h-8 w-8 text-indigo-400" />
                    </div>
                    <h1 className="text-4xl font-extrabold sm:text-6xl mb-6">
                        Effortless <span className="text-indigo-400">Mobile Check-in</span>
                    </h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                        Say goodbye to long lines and paper lists. Our mobile-optimized tools make guest entry fast, secure, and professional.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-20">
                    {steps.map((s, i) => (
                        <div key={i} className="bg-gray-800/50 p-8 rounded-3xl border border-gray-700 hover:border-indigo-500/50 transition-colors">
                            <div className="text-indigo-400 mb-4">{s.icon}</div>
                            <h3 className="text-xl font-bold mb-2">{s.title}</h3>
                            <p className="text-gray-400">{s.description}</p>
                        </div>
                    ))}
                </div>

                <div className="bg-indigo-600 rounded-3xl p-8 lg:p-12 overflow-hidden relative">
                    <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
                        <div className="max-w-xl">
                            <h2 className="text-3xl font-bold mb-4">Streamline your event entry</h2>
                            <p className="text-indigo-100 text-lg mb-8">
                                Compatible with all modern smartphones. No app installation required for basic scanning.
                            </p>
                            <Link to="/events" className="inline-flex items-center px-8 py-4 bg-white text-indigo-600 font-bold rounded-xl hover:bg-indigo-50 transition-colors">
                                View Demo Events
                            </Link>
                        </div>
                        <div className="flex-shrink-0">
                            <ShieldCheck className="h-32 w-32 text-white/20" />
                        </div>
                    </div>
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
                </div>
            </div>
        </div>
    );
};

export default MobileCheckin;
