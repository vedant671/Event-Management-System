
import { Calendar, MapPin, Users, ArrowRight, CheckCircle, Smartphone, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
    return (
        <div className="bg-white">
            {/* Hero Section */}
            <section className="relative pt-16 pb-20 lg:pt-24 lg:pb-28 overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-50 to-white -z-10" />
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 tracking-tight mb-6">
                        Everything you need to <br className="hidden sm:block" />
                        <span className="text-indigo-600">host amazing events</span>
                    </h1>
                    <p className="max-w-2xl mx-auto text-lg sm:text-xl text-gray-600 mb-10">
                        From ticketing to check-in, manage your entire event lifecycle with our powerful, easy-to-use platform. Join thousands of organizers today.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link to="/create-event" className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 md:text-lg shadow-lg hover:shadow-xl transition-all duration-200">
                            Create Event
                            <ArrowRight className="ml-2 h-5 w-5" />
                        </Link>
                        <Link to="/events" className="inline-flex items-center justify-center px-8 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 md:text-lg transition-colors">
                            Browse Events
                        </Link>
                    </div>

                    {/* Stats / Social Proof */}
                    <div className="mt-16 grid grid-cols-2 gap-8 md:grid-cols-4 border-t border-gray-200 pt-8">
                        <div>
                            <div className="text-3xl font-bold text-indigo-600">10k+</div>
                            <div className="text-sm text-gray-500 mt-1">Events Hosted</div>
                        </div>
                        <div>
                            <div className="text-3xl font-bold text-indigo-600">5M+</div>
                            <div className="text-sm text-gray-500 mt-1">Tickets Sold</div>
                        </div>
                        <div>
                            <div className="text-3xl font-bold text-indigo-600">99.9%</div>
                            <div className="text-sm text-gray-500 mt-1">Uptime</div>
                        </div>
                        <div>
                            <div className="text-3xl font-bold text-indigo-600">4.9/5</div>
                            <div className="text-sm text-gray-500 mt-1">User Rating</div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-base text-indigo-600 font-semibold tracking-wide uppercase">Features</h2>
                        <p className="mt-2 text-3xl leading-8 font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                            Tools for every stage of your event
                        </p>
                        <p className="mt-4 max-w-2xl text-xl text-gray-500 mx-auto">
                            We provide everything you need to make your event a success from start to finish.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                        {/* Feature 1 */}
                        <Link to="/event-management" className="bg-white p-8 rounded-xl shadow-sm hover:shadow-lg transition-all border border-gray-100 group">
                            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-6 group-hover:bg-indigo-600 transition-colors">
                                <Calendar className="h-6 w-6 text-indigo-600 group-hover:text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Event Management</h3>
                            <p className="text-gray-600">
                                Create and customize your event page in minutes. Manage dates, locations, and details with our intuitive dashboard.
                            </p>
                        </Link>

                        {/* Feature 2 */}
                        <Link to="/mobile-checkin" className="bg-white p-8 rounded-xl shadow-sm hover:shadow-lg transition-all border border-gray-100 group">
                            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-6 group-hover:bg-indigo-600 transition-colors">
                                <Smartphone className="h-6 w-6 text-indigo-600 group-hover:text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Mobile Check-in</h3>
                            <p className="text-gray-600">
                                Scan tickets and manage entry with our mobile-friendly check-in tools. Keep lines moving fast and secure.
                            </p>
                        </Link>

                        {/* Feature 3 */}
                        <Link to="/secure-payments" className="bg-white p-8 rounded-xl shadow-sm hover:shadow-lg transition-all border border-gray-100 group">
                            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-6 group-hover:bg-indigo-600 transition-colors">
                                <Shield className="h-6 w-6 text-indigo-600 group-hover:text-white" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Secure Payments</h3>
                            <p className="text-gray-600">
                                Accept payments globally with bank-grade security. Get payouts directly to your account with transparent fees.
                            </p>
                        </Link>
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
                            How it works
                        </h2>
                        <p className="mt-4 text-xl text-gray-500">
                            Launch your event in three simple steps
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                        <div className="hidden md:block absolute top-12 left-1/6 right-1/6 h-0.5 bg-gray-200 -z-10" />

                        {/* Step 1 */}
                        <div className="text-center bg-white">
                            <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-white shadow-sm">
                                <span className="text-3xl font-bold text-indigo-600">1</span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Create Event</h3>
                            <p className="text-gray-600 px-4">
                                Set up your event page with details, images, and ticket types.
                            </p>
                        </div>

                        {/* Step 2 */}
                        <div className="text-center bg-white">
                            <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-white shadow-sm">
                                <span className="text-3xl font-bold text-indigo-600">2</span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Promote</h3>
                            <p className="text-gray-600 px-4">
                                Share your event link and use our tools to reach your audience.
                            </p>
                        </div>

                        {/* Step 3 */}
                        <div className="text-center bg-white">
                            <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-white shadow-sm">
                                <span className="text-3xl font-bold text-indigo-600">3</span>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Host</h3>
                            <p className="text-gray-600 px-4">
                                Check in attendees and manage your event day smoothly.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="bg-indigo-700 py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl font-extrabold text-white sm:text-4xl mb-6">
                        Ready to host your next event?
                    </h2>
                    <p className="text-indigo-100 text-lg mb-8 max-w-2xl mx-auto">
                        Get started for free today. No credit card required for free events.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link to="/register" className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-md text-indigo-700 bg-white hover:bg-gray-50 md:text-lg shadow-lg">
                            Get Started for Free
                        </Link>
                        <Link to="/" className="inline-flex items-center justify-center px-8 py-3 border border-indigo-500 text-base font-medium rounded-md text-white hover:bg-indigo-600 md:text-lg">
                            Contact Sales
                        </Link>
                        <Link
                            to="/admin"
                            className="mt-4 inline-flex items-center text-indigo-600 font-semibold hover:text-indigo-500 transition-colors"
                        >
                            Setup Your Account <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default LandingPage;
