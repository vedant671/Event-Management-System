import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Shield, Globe, Zap, CheckCircle, ArrowLeft } from 'lucide-react';

const SetupPayments = () => {
    const [status, setStatus] = useState('pending'); // simulated status

    return (
        <div className="bg-white min-h-screen pt-20 pb-12">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <Link to="/admin" className="inline-flex items-center text-indigo-600 hover:text-indigo-500 font-medium">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Dashboard
                    </Link>
                    <h1 className="text-3xl font-extrabold text-gray-900 mt-4">Payment Configuration</h1>
                    <p className="mt-2 text-lg text-gray-500">Connect your account to start receiving payouts from ticket sales.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                    <div className="md:col-span-2 space-y-8">
                        <div className="bg-indigo-50 rounded-2xl p-8 border border-indigo-100">
                            <div className="flex items-start">
                                <div className="flex-shrink-0 bg-indigo-600 rounded-lg p-3">
                                    <CreditCard className="h-6 w-6 text-white" />
                                </div>
                                <div className="ml-6">
                                    <h3 className="text-xl font-bold text-gray-900 mb-2">Stripe Connect</h3>
                                    <p className="text-gray-600 mb-6">
                                        We use Stripe to ensure secure, fast, and global payment processing. Connect your Stripe account to enable instant payouts and support 135+ currencies.
                                    </p>
                                    <button
                                        className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 transition"
                                        onClick={() => setStatus('connected')}
                                    >
                                        {status === 'connected' ? 'Connected to Stripe' : 'Connect with Stripe'}
                                        {status === 'connected' && <CheckCircle className="ml-2 h-5 w-5" />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="p-6 bg-white rounded-xl border border-gray-100 shadow-sm">
                                <Shield className="h-8 w-8 text-indigo-600 mb-4" />
                                <h4 className="font-bold text-gray-900 mb-1">PCI Compliant</h4>
                                <p className="text-sm text-gray-500">Industry standard security for all transactions.</p>
                            </div>
                            <div className="p-6 bg-white rounded-xl border border-gray-100 shadow-sm">
                                <Globe className="h-8 w-8 text-indigo-600 mb-4" />
                                <h4 className="font-bold text-gray-900 mb-1">Global Reach</h4>
                                <p className="text-sm text-gray-500">Accept payments from customers in 135+ countries.</p>
                            </div>
                            <div className="p-6 bg-white rounded-xl border border-gray-100 shadow-sm">
                                <Zap className="h-8 w-8 text-indigo-600 mb-4" />
                                <h4 className="font-bold text-gray-900 mb-1">Instant Payouts</h4>
                                <p className="text-sm text-gray-500">Funds are deposited directly into your bank account.</p>
                            </div>
                        </div>
                    </div>

                    <div className="md:col-span-1">
                        <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                            <h4 className="font-bold text-gray-900 mb-4 text-sm uppercase tracking-wider">Help & Support</h4>
                            <ul className="space-y-4">
                                <li>
                                    <a href="#" className="text-sm text-indigo-600 hover:text-indigo-500 font-medium">How are fees calculated?</a>
                                </li>
                                <li>
                                    <a href="#" className="text-sm text-indigo-600 hover:text-indigo-500 font-medium">When will I receive my funds?</a>
                                </li>
                                <li>
                                    <a href="#" className="text-sm text-indigo-600 hover:text-indigo-500 font-medium">Country availability</a>
                                </li>
                            </ul>
                            <div className="mt-8 pt-8 border-t border-gray-200">
                                <p className="text-xs text-gray-500 italic">
                                    Need help with your payout settings? <Link to="/contact" className="text-indigo-600 underline">Contact us</Link>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SetupPayments;
