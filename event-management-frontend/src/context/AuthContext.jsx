import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initAuth = async () => {
            const token = localStorage.getItem('accessToken');

            if (token) {
                try {
                    const response = await api.get('/auth/me');
                    setCurrentUser(response.data);
                } catch (error) {
                    console.error("Session restoration failed:", error);
                    localStorage.removeItem('accessToken');
                    setCurrentUser(null);
                }
            }
            setLoading(false);
        };

        if (import.meta.env.VITE_USE_MOCK_AUTH === 'true') {
            setTimeout(() => {
                setLoading(false);
            }, 500);
            return;
        }

        initAuth();
    }, []);

    const login = async (email, password) => {
        if (import.meta.env.VITE_USE_MOCK_AUTH === 'true') {
            const mockUser = { id: 'mock-user-123', email, firstName: 'Mock', lastName: 'User', roles: [{ name: 'organizer' }] };
            setCurrentUser(mockUser);
            return mockUser;
        }

        const response = await api.post('/auth/login', { email, password });
        const { user, accessToken } = response.data;
        localStorage.setItem('accessToken', accessToken);
        setCurrentUser(user);
        return user;
    };

    // Signup does NOT auto-login. It creates the account and returns.
    // The user is then redirected to login page to sign in.
    const signup = async (name, email, password, phone, username) => {
        if (import.meta.env.VITE_USE_MOCK_AUTH === 'true') {
            return { message: 'Account created successfully' };
        }

        const names = name.split(' ');
        const firstName = names[0];
        const lastName = names.slice(1).join(' ') || 'User';

        const response = await api.post('/auth/signup', {
            email,
            username,
            password,
            firstName,
            lastName,
            phoneNumber: phone || undefined
        });

        // Do NOT set token or currentUser here. Account is created, user should login.
        return response.data;
    };


    const logout = async () => {
        if (import.meta.env.VITE_USE_MOCK_AUTH === 'true') {
            setCurrentUser(null);
            return;
        }

        try {
            await api.post('/auth/logout');
        } catch (error) {
            console.error("Logout failed:", error);
        } finally {
            localStorage.removeItem('accessToken');
            setCurrentUser(null);
        }
    };

    const resetPassword = async (identity, newPassword) => {
        return await api.post('/auth/reset-password', { identity, newPassword });
    };

    const updateCurrentUser = async () => {
        try {
            const response = await api.get('/auth/me');
            setCurrentUser(response.data);
        } catch (error) {
            console.error("Failed to update current user state:", error);
        }
    };

    const value = {
        currentUser,
        loading,
        login,
        signup,
        logout,
        resetPassword,
        updateCurrentUser,
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
