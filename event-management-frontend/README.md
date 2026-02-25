# Event Management Frontend

Modern React frontend for the Event Management System.

## 🚀 Features
- **Dynamic Dashboard**: Personalized view for attendees and organizers.
- **Event Discovery**: Search and filter through diverse events.
- **Seamless Booking**: Integrated Stripe checkout flow.
- **QR Ticket Storage**: View and download QR codes for events.
- **Check-in System**: Dedicated scanning interface for organizers.

## 🛠️ Tech Stack
- React 19
- Vite
- Tailwind CSS
- React Router 7
- Lucide React Icons
- Axios

## 📂 Structure
- `src/components`: Reusable UI elements (Navbar, Footer, Button).
- `src/pages`: Page-level components.
- `src/context`: Auth and Global State management.
- `src/api`: Axios instance and interceptors.

## 🏃 Getting Started
```bash
npm install
cp env.example .env
npm run dev
```
Configure `VITE_API_URL` in `.env` to point to your backend (default: `http://localhost:3000/api/v1`).
