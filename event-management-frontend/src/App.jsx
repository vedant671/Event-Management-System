
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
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
import ForgotPassword from './pages/ForgotPassword';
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

// Help Pages
import GettingStarted from './pages/help/GettingStarted';
import PaymentBilling from './pages/help/PaymentBilling';
import HostingEvents from './pages/help/HostingEvents';
import AccountSettings from './pages/help/AccountSettings';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="flex flex-col min-h-screen bg-gray-50">
          <Navbar />
          <main className="flex-grow pt-16">
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/events" element={<Events />} />
              <Route path="/event/:id" element={<EventDetails />} />
              <Route path="/book-ticket/:id" element={<BookTicket />} />
              <Route path="/create-event" element={<CreateEvent />} />
              <Route path="/manage-event/:id" element={<EditEvent />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password/:token" element={<ResetPassword />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/help" element={<HelpCenter />} />
              <Route path="/help/getting-started" element={<GettingStarted />} />
              <Route path="/help/payment-billing" element={<PaymentBilling />} />
              <Route path="/help/hosting-events" element={<HostingEvents />} />
              <Route path="/help/account-settings" element={<AccountSettings />} />
              <Route path="/contact" element={<ContactUs />} />
              <Route path="/terms" element={<TermsOfService />} />
              <Route path="/event-management" element={<EventManagement />} />
              <Route path="/mobile-checkin" element={<MobileCheckin />} />
              <Route path="/secure-payments" element={<SecurePayments />} />
              <Route path="/check-in/:eventId" element={<CheckIn />} />
              <Route path="/demo-events" element={<DemoEvents />} />
              <Route path="/setup-payments" element={<SetupPayments />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
