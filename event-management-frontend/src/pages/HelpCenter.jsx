import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ChevronRight, Search, Book, MessageCircle, FileText } from 'lucide-react';

const HelpCenter = () => {
    const categories = [
        { title: 'Getting Started', icon: <Book className="h-6 w-6" />, description: 'Learn the basics of using EventHub' },
        { title: 'Payment & Billing', icon: <ChevronRight className="h-6 w-6" />, description: 'Questions about tickets and refunds' },
        { title: 'Hosting Events', icon: <MessageCircle className="h-6 w-6" />, description: 'Tools and tips for event organizers' },
        { title: 'Account Settings', icon: <FileText className="h-6 w-6" />, description: 'Manage your profile and security' },
    ];

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <HelpCircle className="h-16 w-16 text-indigo-600 mx-auto mb-4" />
                    <h1 className="text-4xl font-extrabold text-gray-900 mb-4">Help Center</h1>
                    <p className="text-xl text-gray-500 max-w-2xl mx-auto">
                        Everything you need to know about EventHub. Find answers to frequently asked questions or contact our support team.
                    </p>
                    <div className="mt-8 max-w-xl mx-auto relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                        <input
                            type="text"
                            placeholder="Search for help..."
                            className="block w-full pl-10 pr-3 py-4 border border-gray-300 rounded-xl shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {categories.map((cat, idx) => (
                        <Link
                            key={idx}
                            to={`/help/${cat.title.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-')}`}
                            className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow cursor-pointer border border-gray-100 block"
                        >
                            <div className="bg-indigo-50 text-indigo-600 p-3 rounded-xl w-12 h-12 flex items-center justify-center mb-4 text-2xl font-bold">
                                {cat.icon}
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 mb-2">{cat.title}</h3>
                            <p className="text-gray-500 text-sm leading-relaxed">{cat.description}</p>
                        </Link>
                    ))}
                </div>

                <div className="mt-20 bg-indigo-600 rounded-3xl p-10 overflow-hidden relative">
                    <div className="relative z-10 text-white max-w-md">
                        <h2 className="text-3xl font-bold mb-4">Still need help?</h2>
                        <p className="text-indigo-100 mb-8 text-lg">
                            Our support team is available 24/7 to assist with any questions you might have.
                        </p>
                        <Link to="/contact" className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-xl text-indigo-600 bg-white hover:bg-indigo-50 transition-colors">
                            Contact Support
                        </Link>
                    </div>
                    <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl"></div>
                </div>
            </div>
        </div>
    );
};

export default HelpCenter;
