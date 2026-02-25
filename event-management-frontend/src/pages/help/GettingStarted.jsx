import React from 'react';
import HelpLayout from './HelpLayout';

const GettingStarted = () => {
    return (
        <HelpLayout title="Getting Started">
            <section className="mb-8 font-light">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Welcome to EventHub</h2>
                <p className="mb-4">
                    EventHub is the premier platform for discovering, booking, and hosting incredible events around the world. Whether you're looking for a local concert or planning a global conference, we have the tools you need.
                </p>

                <h3 className="text-xl font-bold text-gray-900 mb-2 mt-6 font-semibold">Creating Your Account</h3>
                <p className="mb-4">
                    To get started, click the "Register" button in the top right corner. You can create an account using your email address. Once registered, you'll be able to save events, book tickets, and manage your own event listings.
                </p>

                <h3 className="text-xl font-bold text-gray-900 mb-2 mt-6 font-semibold">Finding Events</h3>
                <p className="mb-4">
                    Use our search and discovery tools on the homepage to find events that interest you. You can filter by category, date, and location to find exactly what you're looking for.
                </p>

                <h3 className="text-xl font-bold text-gray-900 mb-2 mt-6 font-semibold">Booking Your First Ticket</h3>
                <p className="mb-4">
                    Once you find an event you love, simply click "Get Tickets," select your ticket type, and complete the secure payment process. Your tickets will be sent directly to your email and available in your dashboard.
                </p>
            </section>
        </HelpLayout>
    );
};

export default GettingStarted;
