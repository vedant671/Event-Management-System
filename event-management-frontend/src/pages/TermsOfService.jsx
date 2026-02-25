import React from 'react';
import { FileText, Shield, UserCheck, AlertCircle } from 'lucide-react';

const TermsOfService = () => {
    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-gray-100">
                    <div className="text-center mb-12">
                        <FileText className="h-16 w-16 text-indigo-600 mx-auto mb-4" />
                        <h1 className="text-4xl font-extrabold text-gray-900 mb-2">Terms of Service</h1>
                        <p className="text-gray-500">Last updated: February 26, 2026</p>
                    </div>

                    <div className="prose prose-indigo max-w-none space-y-10">
                        <section>
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="bg-indigo-50 text-indigo-600 p-2 rounded-lg">
                                    <UserCheck className="h-6 w-6" />
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900 m-0">1. Acceptance of Terms</h2>
                            </div>
                            <p className="text-gray-600 leading-relaxed">
                                By accessing or using the EventHub platform, you agree to comply with and be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
                            </p>
                        </section>

                        <section>
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="bg-indigo-50 text-indigo-600 p-2 rounded-lg">
                                    <Shield className="h-6 w-6" />
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900 m-0">2. User Conduct</h2>
                            </div>
                            <p className="text-gray-600 leading-relaxed">
                                Users are responsible for all activity under their account. You agree not to use the platform for any unlawful purpose or to conduct events that violate our community standards.
                            </p>
                        </section>

                        <section>
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="bg-indigo-50 text-indigo-600 p-2 rounded-lg">
                                    <AlertCircle className="h-6 w-6" />
                                </div>
                                <h2 className="text-2xl font-bold text-gray-900 m-0">3. Limitation of Liability</h2>
                            </div>
                            <p className="text-gray-600 leading-relaxed">
                                EventHub is a marketplace for events. We are not responsible for the actual conduct of events listed on our platform or for the actions of organizers and attendees.
                            </p>
                        </section>

                        <div className="bg-indigo-50 rounded-2xl p-6 border border-indigo-100">
                            <h3 className="text-indigo-900 font-bold mb-2">Questions about our terms?</h3>
                            <p className="text-indigo-700 text-sm mb-4">
                                We're committed to transparency. If you have any questions regarding these terms, please reach out to our legal team.
                            </p>
                            <a href="mailto:legal@eventhub.com" className="text-indigo-600 font-bold hover:text-indigo-800 transition-colors">
                                legal@eventhub.com
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TermsOfService;
