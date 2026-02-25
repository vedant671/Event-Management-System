# Event Management System

🎫 **Production-ready, enterprise-grade Event Management System** built with NestJS, MySQL, and TypeScript.

## 🚀 Features

- **Multi-Role Authentication** (Admin, Organizer, Attendee, Vendor)
- **Event Lifecycle Management** (Draft → Approval → Publish → Complete)
- **Dynamic Ticketing** (Multiple tiers, early bird pricing, promo codes)
- **Stripe Payment Integration** (Webhooks, refunds)
- **QR Code Check-in System** (Real-time validation)
- **Notifications** (Email, SMS, Push, In-app)
- **Analytics Dashboard** (Revenue, attendance, engagement)
- **Feedback & Ratings** (Post-event reviews)

## 📦 Tech Stack

| Layer | Technology |
|-------|------------|
| **Backend** | NestJS (Node.js) |
| **Database** | MySQL 8.0 |
| **Cache** | Redis |
| **Auth** | JWT + Passport |
| **Payments** | Stripe |
| **Documentation** | Swagger/OpenAPI |
| **Deployment** | Docker + Docker Compose |

## 🏃 Quick Start

### Prerequisites
- Node.js 18+
- MySQL 8.0+
- Redis (optional)
- Stripe account (for payments)

### Installation

```bash
# Clone repository
git clone <repository-url>
cd event-management-system

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your settings

# Initialize database
mysql -u root -p < database/schema.sql

# Start development server
npm run start:dev
```

### Docker Deployment

```bash
cd docker
docker-compose up -d
```

## 📚 API Documentation

Once running, access Swagger docs at:
```
http://localhost:3000/api/docs
```

## 🔌 API Endpoints Overview

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register user |
| POST | `/api/v1/auth/login` | Login |
| POST | `/api/v1/auth/refresh` | Refresh token |
| GET | `/api/v1/auth/me` | Current user |

### Events
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/events` | List events |
| POST | `/api/v1/events` | Create event |
| GET | `/api/v1/events/:id` | Get event |
| PUT | `/api/v1/events/:id` | Update event |
| POST | `/api/v1/events/:id/publish` | Publish event |

### Tickets & Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/events/:id/tickets` | Get ticket types |
| POST | `/api/v1/orders` | Create order |
| POST | `/api/v1/orders/:id/pay` | Payment intent |
| POST | `/api/v1/checkin/scan` | Scan QR code |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/dashboard` | Platform stats |
| GET | `/api/v1/admin/events/pending` | Pending approvals |
| POST | `/api/v1/admin/events/:id/approve` | Approve event |

## 📁 Project Structure

```
src/
├── config/              # Configuration
├── common/              # Shared utilities
│   └── decorators/      # Custom decorators
├── database/
│   └── entities/        # TypeORM entities (12)
├── modules/
│   ├── auth/            # Authentication
│   ├── users/           # User management
│   ├── events/          # Event CRUD
│   ├── tickets/         # Ticketing & pricing
│   ├── orders/          # Order management
│   ├── payments/        # Stripe integration
│   ├── checkin/         # QR check-in
│   ├── notifications/   # Email/push
│   ├── feedback/        # Ratings & reviews
│   ├── analytics/       # Reporting
│   └── admin/           # Admin dashboard
├── app.module.ts
└── main.ts
```

## 🗄️ Database Schema

The system uses **17 MySQL tables**:
- `users`, `roles`, `user_roles` – Authentication & RBAC
- `events`, `event_categories` – Event management
- `ticket_types`, `tickets`, `promo_codes` – Ticketing
- `orders`, `order_items`, `payments` – Commerce
- `check_ins` – Event-day operations
- `notifications` – Communications
- `feedback` – Ratings & reviews
- `vendors`, `event_vendors` – Vendor module
- `activity_logs` – Audit trail

## 🔐 Environment Variables

```env
# Server
PORT=3000
NODE_ENV=development

# Database
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_DATABASE=event_management

# JWT
JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=1d
JWT_REFRESH_SECRET=your-refresh-secret

# Stripe
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email
SMTP_PASS=your-password
```

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Coverage
npm run test:cov
```

## 🚢 Production Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Docker deployment**
   ```bash
   docker-compose -f docker/docker-compose.yml up -d
   ```

3. **Cloud deployment**
   - AWS ECS/EKS, GCP Cloud Run, or Azure Container Apps
   - RDS for MySQL, ElastiCache for Redis
   - Configure load balancer and SSL

## 📜 License

MIT License

---

Built with ❤️ for enterprise event management.
