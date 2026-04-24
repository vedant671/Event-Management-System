import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, User, LogOut, Calendar, Plus, Ticket, LayoutDashboard, Shield, ChevronDown, QrCode } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = async () => {
        await logout();
        setIsOpen(false);
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav className={`fixed w-full z-50 transition-all duration-300 ease-in-out ${
            scrolled ? 'bg-white/80 backdrop-blur-md shadow-premium py-2' : 'bg-transparent py-4'
        }`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-12 items-center">
                    <div className="flex items-center">
                        <Link to="/" className="flex items-center group">
                            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center mr-3 group-hover:rotate-6 transition-all duration-300 ease-in-out shadow-lg shadow-indigo-200">
                                <Plus className="text-white h-6 w-6" />
                            </div>
                            <span className="text-2xl font-black tracking-tight text-gray-900 group-hover:text-indigo-600 transition-colors">
                                Event<span className="text-indigo-600">Hub</span>
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center space-x-1">
                        {currentUser && (
                            <div className="flex items-center space-x-1 mr-4">
                                <NavLink to="/events" active={isActive('/events')} icon={<Calendar className="h-4 w-4" />}>
                                    Explore
                                </NavLink>
                                <NavLink to="/create-event" active={isActive('/create-event')} icon={<Plus className="h-4 w-4" />}>
                                    Create
                                </NavLink>
                                <NavLink to="/dashboard" active={isActive('/dashboard')} icon={<LayoutDashboard className="h-4 w-4" />}>
                                    Dashboard
                                </NavLink>
                                <NavLink to="/my-bookings" active={isActive('/my-bookings')} icon={<Ticket className="h-4 w-4" />}>
                                    Bookings
                                </NavLink>
                                <NavLink to="/admin" active={isActive('/admin')} icon={<Shield className="h-4 w-4" />}>
                                    Admin
                                </NavLink>
                                {currentUser.role === 'organizer' && (
                                    <NavLink to="/scan" active={isActive('/scan')} icon={<QrCode className="h-4 w-4" />}>
                                        Scan Tickets
                                    </NavLink>
                                )}
                            </div>
                        )}

                        <div className={`flex items-center space-x-4 ${currentUser ? 'pl-6 border-l border-gray-200' : ''}`}>
                            {currentUser ? (
                                <div className="flex items-center space-x-4">
                                    <div className="flex items-center space-x-3 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
                                        <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white text-xs font-bold">
                                            {currentUser.firstName?.[0]}
                                        </div>
                                        <span className="text-sm font-semibold text-gray-700">{currentUser.firstName}</span>
                                    </div>
                                    <button
                                        onClick={handleLogout}
                                        className="text-gray-400 hover:text-red-600 p-2 rounded-xl hover:bg-red-50 transition-all duration-300 ease-in-out"
                                        title="Logout"
                                    >
                                        <LogOut className="h-4 w-4" />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <Link to="/login" className="text-gray-600 hover:text-indigo-600 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ease-in-out">
                                        Sign in
                                    </Link>
                                    <Link to="/signup" className="bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all duration-300 ease-in-out btn-hover-effect">
                                        Get Started
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Mobile hamburger */}
                    <div className="md:hidden flex items-center">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="p-2 rounded-xl text-gray-600 hover:bg-gray-100 transition-all duration-300 ease-in-out"
                        >
                            {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
                <div className="md:hidden absolute top-full left-0 w-full bg-white border-b border-gray-100 shadow-2xl animate-in slide-in-from-top-4 duration-300">
                    <div className="px-4 pt-4 pb-6 space-y-2">
                        {currentUser ? (
                            <>
                                <MobileLink to="/events" onClick={() => setIsOpen(false)}>Explore Events</MobileLink>
                                <MobileLink to="/create-event" onClick={() => setIsOpen(false)}>Create Event</MobileLink>
                                <MobileLink to="/my-bookings" onClick={() => setIsOpen(false)}>My Bookings</MobileLink>
                                <MobileLink to="/admin" onClick={() => setIsOpen(false)}>Admin Panel</MobileLink>
                                {currentUser.role === 'organizer' && (
                                    <MobileLink to="/scan" onClick={() => setIsOpen(false)}>Scan Tickets</MobileLink>
                                )}
                                <div className="pt-4 mt-4 border-t border-gray-100">
                                    <button
                                        onClick={handleLogout}
                                        className="w-full flex items-center justify-center space-x-2 py-3 bg-red-50 text-red-600 rounded-xl font-bold"
                                    >
                                        <LogOut className="h-5 w-5" />
                                        <span>Log Out</span>
                                    </button>
                                </div>
                            </>
                        ) : (
                            <div className="grid grid-cols-2 gap-3">
                                <Link to="/login" onClick={() => setIsOpen(false)} className="flex items-center justify-center py-3 bg-gray-50 text-gray-700 rounded-xl font-bold">
                                    Sign in
                                </Link>
                                <Link to="/signup" onClick={() => setIsOpen(false)} className="flex items-center justify-center py-3 bg-indigo-600 text-white rounded-xl font-bold">
                                    Sign up
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
};

const NavLink = ({ to, children, active, icon }) => (
    <Link 
        to={to} 
        className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-300 ease-in-out ${
            active 
            ? 'bg-indigo-50 text-indigo-700' 
            : 'text-gray-500 hover:text-indigo-600 hover:bg-indigo-50/50'
        }`}
    >
        {icon}
        <span>{children}</span>
    </Link>
);

const MobileLink = ({ to, children, onClick }) => (
    <Link 
        to={to} 
        onClick={onClick}
        className="block px-4 py-3 rounded-xl text-base font-bold text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 transition-all duration-300 ease-in-out"
    >
        {children}
    </Link>
);

export default Navbar;
