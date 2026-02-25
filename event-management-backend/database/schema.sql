-- ============================================================
-- EVENT MANAGEMENT SYSTEM - MySQL Database Schema
-- Production-ready schema with RBAC, Events, Ticketing, Payments
-- ============================================================

-- Create Database
CREATE DATABASE IF NOT EXISTS event_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE event_management;

-- ============================================================
-- CORE TABLES
-- ============================================================

-- Roles Table
CREATE TABLE roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    permissions JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_role_name (name)
) ENGINE=InnoDB;

-- Users Table
CREATE TABLE users (
    id CHAR(36) PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    avatar_url VARCHAR(500),
    email_verified BOOLEAN DEFAULT FALSE,
    email_verified_at TIMESTAMP NULL,
    is_active BOOLEAN DEFAULT TRUE,
    last_login_at TIMESTAMP NULL,
    refresh_token_hash VARCHAR(255),
    reset_password_token VARCHAR(255),
    reset_password_expires TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_user_email (email),
    INDEX idx_user_active (is_active)
) ENGINE=InnoDB;

-- User Roles (Many-to-Many)
CREATE TABLE user_roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id CHAR(36) NOT NULL,
    role_id INT NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_by CHAR(36),
    
    UNIQUE KEY unique_user_role (user_id, role_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- EVENT MANAGEMENT
-- ============================================================

-- Event Categories
CREATE TABLE event_categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    icon VARCHAR(100),
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_category_slug (slug)
) ENGINE=InnoDB;

-- Events Table
CREATE TABLE events (
    id CHAR(36) PRIMARY KEY,
    organizer_id CHAR(36) NOT NULL,
    category_id INT,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    short_description VARCHAR(500),
    venue_name VARCHAR(255),
    venue_address TEXT,
    venue_city VARCHAR(100),
    venue_state VARCHAR(100),
    venue_country VARCHAR(100),
    venue_zip VARCHAR(20),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    start_date DATETIME NOT NULL,
    end_date DATETIME NOT NULL,
    timezone VARCHAR(50) DEFAULT 'UTC',
    banner_url VARCHAR(500),
    thumbnail_url VARCHAR(500),
    max_attendees INT,
    current_attendees INT DEFAULT 0,
    status ENUM('draft', 'pending_approval', 'approved', 'published', 'cancelled', 'completed', 'archived') DEFAULT 'draft',
    visibility ENUM('public', 'private', 'unlisted') DEFAULT 'public',
    is_featured BOOLEAN DEFAULT FALSE,
    is_free BOOLEAN DEFAULT FALSE,
    approval_notes TEXT,
    approved_by CHAR(36),
    approved_at TIMESTAMP NULL,
    published_at TIMESTAMP NULL,
    cancelled_at TIMESTAMP NULL,
    cancellation_reason TEXT,
    meta_title VARCHAR(255),
    meta_description VARCHAR(500),
    tags JSON,
    settings JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_event_organizer (organizer_id),
    INDEX idx_event_category (category_id),
    INDEX idx_event_status (status),
    INDEX idx_event_dates (start_date, end_date),
    INDEX idx_event_featured (is_featured),
    INDEX idx_event_slug (slug),
    FULLTEXT INDEX ft_event_search (title, description, venue_name, venue_city),
    
    FOREIGN KEY (organizer_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (category_id) REFERENCES event_categories(id) ON DELETE SET NULL,
    FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- TICKETING & PRICING
-- ============================================================

-- Ticket Types
CREATE TABLE ticket_types (
    id CHAR(36) PRIMARY KEY,
    event_id CHAR(36) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(3) DEFAULT 'USD',
    quantity INT NOT NULL,
    sold_count INT DEFAULT 0,
    reserved_count INT DEFAULT 0,
    min_per_order INT DEFAULT 1,
    max_per_order INT DEFAULT 10,
    sale_start_date DATETIME,
    sale_end_date DATETIME,
    early_bird_price DECIMAL(10, 2),
    early_bird_end_date DATETIME,
    is_visible BOOLEAN DEFAULT TRUE,
    is_transferable BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_ticket_event (event_id),
    INDEX idx_ticket_dates (sale_start_date, sale_end_date),
    
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Promo Codes
CREATE TABLE promo_codes (
    id CHAR(36) PRIMARY KEY,
    event_id CHAR(36) NOT NULL,
    code VARCHAR(50) NOT NULL,
    description VARCHAR(255),
    discount_type ENUM('percentage', 'fixed') NOT NULL,
    discount_value DECIMAL(10, 2) NOT NULL,
    max_uses INT,
    used_count INT DEFAULT 0,
    min_order_amount DECIMAL(10, 2),
    valid_from DATETIME,
    valid_until DATETIME,
    is_active BOOLEAN DEFAULT TRUE,
    applicable_ticket_types JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_event_code (event_id, code),
    INDEX idx_promo_code (code),
    
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- ORDERS & PAYMENTS
-- ============================================================

-- Orders Table
CREATE TABLE orders (
    id CHAR(36) PRIMARY KEY,
    order_number VARCHAR(20) NOT NULL UNIQUE,
    user_id CHAR(36) NOT NULL,
    event_id CHAR(36) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    discount_amount DECIMAL(10, 2) DEFAULT 0.00,
    tax_amount DECIMAL(10, 2) DEFAULT 0.00,
    fee_amount DECIMAL(10, 2) DEFAULT 0.00,
    total_amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    promo_code_id CHAR(36),
    status ENUM('pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled') DEFAULT 'pending',
    billing_name VARCHAR(200),
    billing_email VARCHAR(255),
    billing_phone VARCHAR(20),
    billing_address TEXT,
    notes TEXT,
    expires_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_order_user (user_id),
    INDEX idx_order_event (event_id),
    INDEX idx_order_status (status),
    INDEX idx_order_number (order_number),
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE RESTRICT,
    FOREIGN KEY (promo_code_id) REFERENCES promo_codes(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Order Items
CREATE TABLE order_items (
    id CHAR(36) PRIMARY KEY,
    order_id CHAR(36) NOT NULL,
    ticket_type_id CHAR(36) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    total_price DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_order_item_order (order_id),
    
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (ticket_type_id) REFERENCES ticket_types(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Payments Table
CREATE TABLE payments (
    id CHAR(36) PRIMARY KEY,
    order_id CHAR(36) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    payment_method VARCHAR(50),
    provider ENUM('stripe', 'razorpay', 'paypal', 'manual') NOT NULL,
    provider_payment_id VARCHAR(255),
    provider_customer_id VARCHAR(255),
    status ENUM('pending', 'processing', 'succeeded', 'failed', 'refunded', 'partially_refunded') DEFAULT 'pending',
    failure_reason TEXT,
    refund_amount DECIMAL(10, 2),
    refunded_at TIMESTAMP NULL,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_payment_order (order_id),
    INDEX idx_payment_provider (provider, provider_payment_id),
    INDEX idx_payment_status (status),
    
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ============================================================
-- TICKETS & CHECK-IN
-- ============================================================

-- Tickets (Individual tickets issued)
CREATE TABLE tickets (
    id CHAR(36) PRIMARY KEY,
    ticket_number VARCHAR(20) NOT NULL UNIQUE,
    order_id CHAR(36) NOT NULL,
    order_item_id CHAR(36) NOT NULL,
    ticket_type_id CHAR(36) NOT NULL,
    event_id CHAR(36) NOT NULL,
    holder_id CHAR(36),
    holder_name VARCHAR(200),
    holder_email VARCHAR(255),
    holder_phone VARCHAR(20),
    qr_code VARCHAR(255) NOT NULL UNIQUE,
    barcode VARCHAR(50) UNIQUE,
    status ENUM('active', 'used', 'cancelled', 'transferred', 'expired') DEFAULT 'active',
    checked_in_at TIMESTAMP NULL,
    checked_in_by CHAR(36),
    transferred_at TIMESTAMP NULL,
    transferred_to CHAR(36),
    cancelled_at TIMESTAMP NULL,
    cancellation_reason TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_ticket_order (order_id),
    INDEX idx_ticket_event (event_id),
    INDEX idx_ticket_holder (holder_id),
    INDEX idx_ticket_qr (qr_code),
    INDEX idx_ticket_status (status),
    
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE RESTRICT,
    FOREIGN KEY (order_item_id) REFERENCES order_items(id) ON DELETE RESTRICT,
    FOREIGN KEY (ticket_type_id) REFERENCES ticket_types(id) ON DELETE RESTRICT,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE RESTRICT,
    FOREIGN KEY (holder_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (checked_in_by) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (transferred_to) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Check-ins Log
CREATE TABLE check_ins (
    id CHAR(36) PRIMARY KEY,
    ticket_id CHAR(36) NOT NULL,
    event_id CHAR(36) NOT NULL,
    scanned_by CHAR(36) NOT NULL,
    scan_type ENUM('entry', 'exit', 'reentry') DEFAULT 'entry',
    scan_result ENUM('success', 'already_used', 'invalid', 'expired', 'cancelled') NOT NULL,
    scan_location VARCHAR(255),
    device_info VARCHAR(255),
    ip_address VARCHAR(45),
    notes TEXT,
    scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_checkin_ticket (ticket_id),
    INDEX idx_checkin_event (event_id),
    INDEX idx_checkin_time (scanned_at),
    
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE RESTRICT,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE RESTRICT,
    FOREIGN KEY (scanned_by) REFERENCES users(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- ============================================================
-- NOTIFICATIONS
-- ============================================================

CREATE TABLE notifications (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSON,
    channel ENUM('email', 'sms', 'push', 'in_app') DEFAULT 'in_app',
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP NULL,
    sent_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_notification_user (user_id),
    INDEX idx_notification_read (is_read),
    INDEX idx_notification_type (type),
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- FEEDBACK & RATINGS
-- ============================================================

CREATE TABLE feedback (
    id CHAR(36) PRIMARY KEY,
    event_id CHAR(36) NOT NULL,
    user_id CHAR(36) NOT NULL,
    rating TINYINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review TEXT,
    is_anonymous BOOLEAN DEFAULT FALSE,
    is_published BOOLEAN DEFAULT TRUE,
    helpful_count INT DEFAULT 0,
    organizer_response TEXT,
    organizer_responded_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_event_user_feedback (event_id, user_id),
    INDEX idx_feedback_event (event_id),
    INDEX idx_feedback_rating (rating),
    
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- VENDORS & SPONSORS (Optional Module)
-- ============================================================

CREATE TABLE vendors (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36) NOT NULL,
    company_name VARCHAR(255) NOT NULL,
    description TEXT,
    logo_url VARCHAR(500),
    website VARCHAR(255),
    contact_email VARCHAR(255),
    contact_phone VARCHAR(20),
    category VARCHAR(100),
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    INDEX idx_vendor_user (user_id),
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE event_vendors (
    id CHAR(36) PRIMARY KEY,
    event_id CHAR(36) NOT NULL,
    vendor_id CHAR(36) NOT NULL,
    booth_number VARCHAR(50),
    sponsorship_tier ENUM('platinum', 'gold', 'silver', 'bronze', 'exhibitor') DEFAULT 'exhibitor',
    sponsorship_amount DECIMAL(10, 2),
    notes TEXT,
    status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE KEY unique_event_vendor (event_id, vendor_id),
    
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- AUDIT & ACTIVITY LOGS
-- ============================================================

CREATE TABLE activity_logs (
    id CHAR(36) PRIMARY KEY,
    user_id CHAR(36),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id CHAR(36),
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_activity_user (user_id),
    INDEX idx_activity_entity (entity_type, entity_id),
    INDEX idx_activity_time (created_at),
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ============================================================
-- SEED DATA
-- ============================================================

-- Insert Default Roles
INSERT INTO roles (name, description, permissions) VALUES
('admin', 'Platform Administrator', '{"all": true}'),
('organizer', 'Event Organizer', '{"events": ["create", "read", "update", "delete"], "tickets": ["create", "read", "update"], "orders": ["read"], "analytics": ["read"]}'),
('attendee', 'Event Attendee', '{"events": ["read"], "tickets": ["read"], "orders": ["create", "read"]}'),
('vendor', 'Vendor/Sponsor', '{"events": ["read"], "vendors": ["read", "update"]}');

-- Insert Default Categories
INSERT INTO event_categories (name, slug, icon, description) VALUES
('Conference', 'conference', 'building', 'Professional conferences and summits'),
('Workshop', 'workshop', 'tools', 'Hands-on learning sessions'),
('Concert', 'concert', 'music', 'Live music performances'),
('Sports', 'sports', 'trophy', 'Sporting events and competitions'),
('Networking', 'networking', 'users', 'Business networking events'),
('Exhibition', 'exhibition', 'image', 'Trade shows and exhibitions'),
('Webinar', 'webinar', 'video', 'Online virtual events'),
('Festival', 'festival', 'star', 'Cultural and entertainment festivals'),
('Meetup', 'meetup', 'coffee', 'Community meetups'),
('Other', 'other', 'calendar', 'Other events');
