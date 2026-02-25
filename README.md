# Event Management Platform - Full Stack

A production-ready Event Management System featuring a NestJS backend and a React/Vite frontend.

## 📁 Project Structure

This repository is organized as a monorepo-style structure:

- **[event-management-backend](./event-management-backend)**: NestJS API with TypeORM & MySQL.
- **[event-management-frontend](./event-management-frontend)**: React + Vite frontend with Tailwind CSS.

---

## 🚀 Performance Features

- **Real-time Sync**: Live attendee counts and dashboard statistics via polling.
- **Digital Tickets**: Automated QR code generation for every order.
- **Secure Payments**: Stripe integration for ticket booking and simulated payouts.
- **Mobile Optimized**: Responsive design for scanning tickets on-the-go.

## 🛠️ Tech Stack

### Backend
- **Framework**: NestJS (TypeScript)
- **Database**: TypeORM with MySQL/SQLite
- **Auth**: JWT with Passport & HTTP-only Cookies
- **Email**: Nodemailer for ticket delivery

### Frontend
- **Framework**: React 19 + Vite
- **Styling**: Vanilla CSS + Tailwind
- **Routing**: React Router 7
- **Icons**: Lucide React

---

## 🏃 Quick Start

### 1. Prerequisites
- Node.js (v18+)
- MySQL (v8+) or SQLite
- Stripe Account (for payments)

### 2. Setup Backend
```bash
cd event-management-backend
npm install
cp .env.example .env
# Configure your DB and Stripe keys in .env
npm run dev
```

### 3. Setup Frontend
```bash
cd event-management-frontend
npm install
cp env.example .env
npm run dev
```

The app will be available at `http://localhost:3001`.

## 📸 Core Modules
1. **Auth**: Secure Login/Register with Role-based access.
2. **Events**: Creation, Editing, and Approval workflows.
3. **Ticketing**: Multi-tier pricing and QR generation.
4. **Admin**: Platform-wide stats and event approval.
5. **Help Center**: Integrated support documentation.

---

Built with ❤️ for Seamless Event Management.
