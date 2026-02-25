import React from 'react';
import HelpLayout from './HelpLayout';

const HostingEvents = () => {
    return (
        <HelpLayout title="Hosting Events">
            <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Becoming an Organizer</h2>
                <p className="mb-4">
                    Anyone can host an event on EventHub. From small meetups to large festivals, our platform provides the tools you need to succeed.
                </p>

                <h3 className="text-xl font-bold text-gray-900 mb-2 mt-6 font-semibold">Creating an Event</h3>
                <p className="mb-4">
                    Click "Create Event" in the navigation bar to start. You'll need to provide details like title, description, date, location, and ticket types. You can also upload a banner image to make your event stand out.
                </p>

                <h3 className="text-xl font-bold text-gray-900 mb-2 mt-6 font-semibold">Managing Your Attendees</h3>
                <p className="mb-4">
                    Your dashboard provides real-time statistics on ticket sales and attendee check-ins. You can see who has registered and use our mobile check-in tool to scan tickets at the door.
                </p>

                <h3 className="text-xl font-bold text-gray-900 mb-2 mt-6 font-semibold">Promoting Your Event</h3>
                <p className="mb-4">
                    Use our built-in promo code tool to offer discounts and track marketing success. You can also share your event's unique URL on social media to reach a wider audience.
                </p>
            </section>
        </HelpLayout>
    );
};

export default HostingEvents;
