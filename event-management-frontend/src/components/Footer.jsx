
import { Link } from 'react-router-dom';

const Footer = () => {
    return (
        <footer className="bg-gray-900 text-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div className="col-span-1 md:col-span-1">
                        <span className="text-2xl font-bold text-indigo-400">EventHub</span>
                        <p className="mt-4 text-gray-400 text-sm">
                            The complete platform for hosting, managing, and attending events.
                        </p>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-gray-200 tracking-wider uppercase mb-4">Platform</h3>
                        <ul className="space-y-3">
                            <li><Link to="/events" className="text-gray-400 hover:text-white text-sm">Browse Events</Link></li>
                            <li><Link to="/create-event" className="text-gray-400 hover:text-white text-sm">Host Event</Link></li>
                            <li><Link to="/events" className="text-gray-400 hover:text-white text-sm">Pricing</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-gray-200 tracking-wider uppercase mb-4">Support</h3>
                        <ul className="space-y-3">
                            <li><Link to="/help" className="text-gray-400 hover:text-white text-sm">Help Center</Link></li>
                            <li><Link to="/contact" className="text-gray-400 hover:text-white text-sm">Contact Us</Link></li>
                            <li><Link to="/terms" className="text-gray-400 hover:text-white text-sm">Terms of Service</Link></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-gray-200 tracking-wider uppercase mb-4">Connect</h3>
                        <ul className="space-y-3">
                            <li><a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white text-sm">Twitter</a></li>
                            <li><a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white text-sm">Facebook</a></li>
                            <li><a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white text-sm">Instagram</a></li>
                        </ul>
                    </div>
                </div>

                <div className="mt-12 border-t border-gray-800 pt-8 text-center">
                    <p className="text-gray-400 text-sm">
                        &copy; {new Date().getFullYear()} EventHub. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
