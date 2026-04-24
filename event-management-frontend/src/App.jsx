
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import CreateEvent from './pages/CreateEvent';
import EditEvent from './pages/EditEvent';
import Events from './pages/Events';
import EventDetails from './pages/EventDetails';
import BookTicket from './pages/BookTicket';
import Admin from './pages/Admin';
import Dashboard from './pages/Dashboard';
import ResetPassword from './pages/ResetPassword';
import HelpCenter from './pages/HelpCenter';
import ContactUs from './pages/ContactUs';
import TermsOfService from './pages/TermsOfService';
import EventManagement from './pages/EventManagement';
import MobileCheckin from './pages/MobileCheckin';
import SecurePayments from './pages/SecurePayments';
import CheckIn from './pages/CheckIn';
import DemoEvents from './pages/DemoEvents';
import SetupPayments from './pages/SetupPayments';
import MyBookings from './pages/MyBookings';
import PaymentSuccess from './pages/PaymentSuccess';
import ScanTicket from './pages/ScanTicket';

// Help Pages
import GettingStarted from './pages/help/GettingStarted';
import PaymentBilling from './pages/help/PaymentBilling';
import HostingEvents from './pages/help/HostingEvents';
import AccountSettings from './pages/help/AccountSettings';

function App() {
  const { currentUser } = useAuth();

  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-gray-50">
        {currentUser && <Navbar />}
        <main className={`flex-grow ${currentUser ? 'pt-16' : ''}`}>
          <Routes>
            {/* Authentication flow - always public */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Register />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Protected routes - everything else requires login */}
            <Route path="/" element={
               <ProtectedRoute><LandingPage /></ProtectedRoute>
            } />
            <Route path="/events" element={
              <ProtectedRoute><Events /></ProtectedRoute>
            } />
            <Route path="/event/:id" element={
              <ProtectedRoute><EventDetails /></ProtectedRoute>
            } />
            
            <Route path="/help" element={
              <ProtectedRoute><HelpCenter /></ProtectedRoute>
            } />
            <Route path="/help/getting-started" element={<ProtectedRoute><GettingStarted /></ProtectedRoute>} />
            <Route path="/help/payment-billing" element={<ProtectedRoute><PaymentBilling /></ProtectedRoute>} />
            <Route path="/help/hosting-events" element={<ProtectedRoute><HostingEvents /></ProtectedRoute>} />
            <Route path="/help/account-settings" element={<ProtectedRoute><AccountSettings /></ProtectedRoute>} />
            
            <Route path="/contact" element={<ProtectedRoute><ContactUs /></ProtectedRoute>} />
            <Route path="/terms" element={<ProtectedRoute><TermsOfService /></ProtectedRoute>} />
            <Route path="/event-management" element={<ProtectedRoute><EventManagement /></ProtectedRoute>} />
            <Route path="/mobile-checkin" element={<ProtectedRoute><MobileCheckin /></ProtectedRoute>} />
            <Route path="/secure-payments" element={<ProtectedRoute><SecurePayments /></ProtectedRoute>} />
            <Route path="/demo-events" element={<ProtectedRoute><DemoEvents /></ProtectedRoute>} />

            <Route path="/book-ticket/:id" element={
              <ProtectedRoute><BookTicket /></ProtectedRoute>
            } />
            <Route path="/book/:id" element={
              <ProtectedRoute><BookTicket /></ProtectedRoute>
            } />
            <Route path="/dashboard" element={
              <ProtectedRoute><Dashboard /></ProtectedRoute>
            } />

            <Route path="/create-event" element={
              <ProtectedRoute><CreateEvent /></ProtectedRoute>
            } />
            <Route path="/manage-event/:id" element={
              <ProtectedRoute><EditEvent /></ProtectedRoute>
            } />
            <Route path="/check-in/:eventId" element={
              <ProtectedRoute><CheckIn /></ProtectedRoute>
            } />
            <Route path="/setup-payments" element={
              <ProtectedRoute><SetupPayments /></ProtectedRoute>
            } />

            <Route path="/admin" element={
              <ProtectedRoute><Admin /></ProtectedRoute>
            } />

            <Route path="/my-bookings" element={
              <ProtectedRoute><MyBookings /></ProtectedRoute>
            } />
            <Route path="/scan" element={
              <ProtectedRoute><ScanTicket /></ProtectedRoute>
            } />
            <Route path="/payment-success" element={
              <ProtectedRoute><PaymentSuccess /></ProtectedRoute>
            } />

            {/* Catch all - redirect to Landing or Login */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        {currentUser && <Footer />}
      </div>
    </Router>
  );
}



export default App;
