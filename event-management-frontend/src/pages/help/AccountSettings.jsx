import React from 'react';
import HelpLayout from './HelpLayout';

const AccountSettings = () => {
    return (
        <HelpLayout title="Account Settings">
            <section className="mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Managing Your Profile</h2>
                <p className="mb-4">
                    You can update your personal information, including your name, email address, and profile picture, directly from your account settings page.
                </p>

                <h3 className="text-xl font-bold text-gray-900 mb-2 mt-6 font-semibold">Security and Password</h3>
                <p className="mb-4">
                    We recommend using a strong, unique password for your EventHub account. You can change your password at any time if you feel your security has been compromised.
                </p>

                <h3 className="text-xl font-bold text-gray-900 mb-2 mt-6 font-semibold">Email Notifications</h3>
                <p className="mb-4">
                    You can control which emails you receive from us, such as event updates, ticket confirmations, and marketing newsletters, through your notification preferences.
                </p>

                <h3 className="text-xl font-bold text-gray-900 mb-2 mt-6 font-semibold">Deleting Your Account</h3>
                <p className="mb-4">
                    If you wish to leave EventHub, you can request account deletion. Please note that this action is permanent and will remove all your saved events and ticket history.
                </p>
            </section>
        </HelpLayout>
    );
};

export default AccountSettings;
