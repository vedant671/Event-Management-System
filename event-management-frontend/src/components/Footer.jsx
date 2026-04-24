import { Link } from 'react-router-dom';
import { Mail, Github, Twitter, Instagram, Linkedin, ArrowRight, Plus } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-white border-t border-gray-100 mt-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-16">
                    {/* Brand Section */}
                    <div className="md:col-span-4">
                        <Link to="/" className="flex items-center group mb-6">
                            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center mr-3 shadow-lg shadow-indigo-100">
                                <Plus className="text-white h-6 w-6" />
                            </div>
                            <span className="text-2xl font-black tracking-tighter text-gray-900 leading-none">
                                Event<span className="text-indigo-600">Hub</span>
                            </span>
                        </Link>
                        <p className="text-gray-500 font-medium leading-relaxed mb-8 max-w-sm">
                            The next-generation platform for event organizers and attendees. Manage your entire lifecycle from ticketing to check-in with ease.
                        </p>
                        <div className="flex space-x-4">
                            <SocialIcon icon={<Twitter className="h-5 w-5" />} href="#" />
                            <SocialIcon icon={<Linkedin className="h-5 w-5" />} href="#" />
                            <SocialIcon icon={<Instagram className="h-5 w-5" />} href="#" />
                            <SocialIcon icon={<Github className="h-5 w-5" />} href="#" />
                        </div>
                    </div>

                    {/* Links Sections */}
                    <div className="md:col-span-2">
                        <h4 className="text-xs font-black text-gray-900 uppercase tracking-[0.2em] mb-8">Navigation</h4>
                        <ul className="space-y-4">
                            <FooterLink to="/events">Explore Events</FooterLink>
                            <FooterLink to="/create-event">Host Event</FooterLink>
                            <FooterLink to="/demo-events">Demo Library</FooterLink>
                            <FooterLink to="/pricing">Pricing Plan</FooterLink>
                        </ul>
                    </div>

                    <div className="md:col-span-2">
                        <h4 className="text-xs font-black text-gray-900 uppercase tracking-[0.2em] mb-8">Resource</h4>
                        <ul className="space-y-4">
                            <FooterLink to="/help">Help Center</FooterLink>
                            <FooterLink to="/contact">Contact Support</FooterLink>
                            <FooterLink to="/terms">Our Terms</FooterLink>
                            <FooterLink to="/privacy">Privacy Policy</FooterLink>
                        </ul>
                    </div>

                    {/* Newsletter */}
                    <div className="md:col-span-4">
                        <h4 className="text-xs font-black text-gray-900 uppercase tracking-[0.2em] mb-8">Newsletter</h4>
                        <p className="text-gray-500 font-medium mb-6">Join 10,000+ creators for weekly event insights.</p>
                        <form className="relative group">
                            <input 
                                type="email" 
                                placeholder="Email address"
                                className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:bg-white transition-all duration-300 ease-in-out pr-14 font-medium"
                            />
                            <button className="absolute right-2 top-2 p-2.5 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all duration-300 ease-in-out">
                                <ArrowRight className="h-5 w-5" />
                            </button>
                        </form>
                    </div>
                </div>

                <div className="mt-20 pt-10 border-t border-gray-50 flex flex-col md:flex-row justify-between items-center gap-6">
                    <p className="text-gray-400 text-sm font-bold">
                        &copy; {new Date().getFullYear()} EventHub. All rights reserved.
                    </p>
                    <div className="flex space-x-8 text-sm font-bold text-gray-400">
                        <a href="#" className="hover:text-indigo-600 transition-all duration-300 ease-in-out">Systems Status</a>
                        <a href="#" className="hover:text-indigo-600 transition-all duration-300 ease-in-out">Security Audit</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

const SocialIcon = ({ icon, href }) => (
    <a 
        href={href} 
        className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-indigo-600 hover:text-white transition-all duration-300 ease-in-out hover:-translate-y-1 shadow-sm"
    >
        {icon}
    </a>
);

const FooterLink = ({ to, children }) => (
    <li>
        <Link 
            to={to} 
            className="text-gray-500 hover:text-indigo-600 font-bold text-sm transition-all duration-300 ease-in-out flex items-center group"
        >
            <div className="w-0 group-hover:w-2 h-[2px] bg-indigo-600 mr-0 group-hover:mr-2 transition-all duration-300" />
            {children}
        </Link>
    </li>
);

export default Footer;
