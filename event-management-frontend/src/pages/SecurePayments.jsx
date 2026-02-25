import React from 'react';
import { Shield, CreditCard, Lock, RefreshCcw, DollarSign, CheckCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const SecurePayments = () => {
    const benefits = [
        { title: 'Instant Payouts', description: 'Get your funds quickly after ticket sales.', icon: <DollarSign className="h-6 w-6" /> },
        { title: 'Global Coverage', description: 'Accept payments in over 135+ currencies.', icon: <RefreshCcw className="h-6 w-6" /> },
        { title: 'PCI Compliance', description: 'Bank-grade security for every transaction.', icon: <Lock className="h-6 w-6" /> }
    ];

    return (
        <div className="bg-white min-h-screen">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
                <div className="bg-indigo-50 rounded-3xl overflow-hidden shadow-sm lg:flex lg:items-center">
                    <div className="p-8 lg:p-16 lg:flex-grow">
                        <div className="flex items-center space-x-2 text-indigo-600 font-bold mb-4">
                            <Shield className="h-5 w-5" />
                            <span>Secure Transactions</span>
                        </div>
                        <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl mb-6">
                            Industry-Leading <span className="text-indigo-600">Secure Payments</span>
                        </h1>
                        <p className="text-lg text-gray-600 mb-10 leading-relaxed max-w-xl">
                            We've partnered with Stripe to ensure your attendees' data is always protected and your payouts are seamless.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-10">
                            {benefits.map((b, i) => (
                                <div key={i} className="flex items-start">
                                    <div className="flex-shrink-0 bg-white p-2 rounded-lg shadow-sm">
                                        {b.icon}
                                    </div>
                                    <div className="ml-3">
                                        <h3 className="font-bold text-gray-900">{b.title}</h3>
                                        <p className="text-sm text-gray-500">{b.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <Link to="/register" className="inline-flex items-center px-8 py-4 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all">
                            Setup Your Account
                            <ArrowRight className="ml-2 h-5 w-5" />
                        </Link>
                    </div>

                    <div className="lg:w-1/3 bg-indigo-600 p-12 lg:h-full flex flex-col justify-center text-white">
                        <div className="space-y-8">
                            <div className="flex items-center space-x-4">
                                <CheckCircle className="h-6 w-6 text-indigo-300" />
                                <span>3D Secure 2.0 Support</span>
                            </div>
                            <div className="flex items-center space-x-4">
                                <CheckCircle className="h-6 w-6 text-indigo-300" />
                                <span>Advanced Fraud Protection</span>
                            </div>
                            <div className="flex items-center space-x-4">
                                <CheckCircle className="h-6 w-6 text-indigo-300" />
                                <span>Automatic Refund Systems</span>
                            </div>
                        </div>
                        <div className="mt-12 bg-white/10 p-6 rounded-2xl border border-white/20">
                            <CreditCard className="h-12 w-12 text-white mb-4" />
                            <p className="font-medium">Accept Apple Pay, Google Pay, and all major credit cards.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SecurePayments;
