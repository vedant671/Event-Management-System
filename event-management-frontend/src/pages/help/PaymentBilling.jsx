import React from 'react';
import HelpLayout from './HelpLayout';

const PaymentBilling = () => {
    return (
        <HelpLayout title="Payment & Billing">
            <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Safe and Secure Payments</h2>
                <p className="mb-4">
                    We use Stripe, a world-class payment processor, to ensure your transactions are always safe and encrypted. We never store your full credit card details on our servers.
                </p>

                <h3 className="text-xl font-bold text-gray-900 mb-2 mt-6 font-semibold font-semibold">Ticket Pricing</h3>
                <p className="mb-4">
                    Prices for events are set by the organizers. Some events may include additional service fees to cover processing costs. You will always see the total price before confirming your purchase.
                </p>

                <h3 className="text-xl font-bold text-gray-900 mb-2 mt-6 font-semibold">Refund Policy</h3>
                <p className="mb-4">
                    Refund policies vary by event and are determined by the organizer. You can find the specific refund policy on the event details page. If an event is cancelled, you will typically receive a full refund automatically.
                </p>

                <h3 className="text-xl font-bold text-gray-900 mb-2 mt-6 font-semibold">Payouts for Organizers</h3>
                <p className="mb-4">
                    Organizers can request payouts through their dashboard. Once a payout is requested, funds are typically transferred to your connected bank account within 3-5 business days.
                </p>
            </section>
        </HelpLayout>
    );
};

export default PaymentBilling;
