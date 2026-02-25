import React from 'react';
import { Calendar, Layout, Users, BarChart3, Clock, Settings, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const EventManagement = () => {
    const features = [
        {
            title: 'Easy Setup',
            description: 'Create your event in minutes with our intuitive step-by-step builder.',
            icon: <Layout className="h-6 w-6 text-indigo-600" />
        },
        {
            title: 'Attendee Tracking',
            description: 'Monitor registrations and manage attendee lists in real-time.',
            icon: <Users className="h-6 w-6 text-indigo-600" />
        },
        {
            title: 'Analytics Dashboard',
            description: 'Get deep insights into ticket sales and attendee demographics.',
            icon: <BarChart3 className="h-6 w-6 text-indigo-600" />
        }
    ];

    return (
        <div className="bg-white min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
                <div className="lg:grid lg:grid-cols-2 lg:gap-16 items-center">
                    <div>
                        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight sm:text-5xl mb-6">
                            Full-Lifecycle <span className="text-indigo-600">Event Management</span>
                        </h1>
                        <p className="text-lg text-gray-500 mb-8 leading-relaxed">
                            Our powerful dashboard gives you everything you need to host successful events. From small workshops to large conferences, manage every detail from one place.
                        </p>

                        <div className="space-y-6">
                            {features.map((f, i) => (
                                <div key={i} className="flex items-start">
                                    <div className="flex-shrink-0 bg-indigo-50 p-3 rounded-lg">
                                        {f.icon}
                                    </div>
                                    <div className="ml-4">
                                        <h3 className="text-lg font-bold text-gray-900">{f.title}</h3>
                                        <p className="text-gray-500">{f.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-10">
                            <Link to="/create-event" className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors">
                                Start Managing Now
                                <ArrowRight className="ml-2 h-5 w-5" />
                            </Link>
                        </div>
                    </div>

                    <div className="mt-12 lg:mt-0 relative">
                        <div className="bg-indigo-100 rounded-2xl p-4 sm:p-8 overflow-hidden shadow-2xl">
                            <img
                                src="https://images.unsplash.com/photo-1540575861501-7cf05a4b125a?ixlib=rb-4.0.3&auto=format&fit=crop&w=1740&q=80"
                                alt="Event Management Dashboard"
                                className="rounded-xl shadow-lg w-full h-auto object-cover"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EventManagement;
