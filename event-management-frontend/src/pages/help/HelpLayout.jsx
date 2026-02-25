import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const HelpLayout = ({ title, children }) => {
    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <div className="flex-grow py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-3xl mx-auto">
                    <Link
                        to="/help"
                        className="inline-flex items-center text-indigo-600 hover:text-indigo-500 mb-8 font-medium transition-colors"
                    >
                        <ArrowLeft className="h-5 w-5 mr-2" />
                        Back to Help Center
                    </Link>
                    <h1 className="text-4xl font-extrabold text-gray-900 mb-8">{title}</h1>
                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
                        <div className="prose prose-indigo max-w-none text-gray-600">
                            {children}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HelpLayout;
