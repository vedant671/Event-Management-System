import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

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
                    // Interceptor will handle refresh, but if both fail:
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
            return;
        }

        try {
            const response = await api.post('/auth/login', { email, password });
            const { user, accessToken } = response.data;
            localStorage.setItem('accessToken', accessToken);
            setCurrentUser(user);
            return user;
        } catch (error) {
            throw error;
        }
    };

    const register = async (name, email, password, role) => {
        if (import.meta.env.VITE_USE_MOCK_AUTH === 'true') {
            const mockUser = { id: 'mock-user-123', email, firstName: name, roles: [{ name: role }] };
            setCurrentUser(mockUser);
            return;
        }

        try {
            // Split name into firstName and lastName for the backend DTO
            const names = name.split(' ');
            const firstName = names[0];
            const lastName = names.slice(1).join(' ') || 'User';

            const response = await api.post('/auth/register', {
                email,
                password,
                firstName,
                lastName,
                role: role.toLowerCase()
            });
            const { user, accessToken } = response.data;
            localStorage.setItem('accessToken', accessToken);
            setCurrentUser(user);
            return user;
        } catch (error) {
            throw error;
        }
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

    // Placeholder for Forgot Password call
    const forgotPassword = async (email) => {
        return await api.post('/auth/forgot-password', { email });
    };

    // Placeholder for Reset Password call
    const resetPassword = async (token, newPassword) => {
        return await api.post('/auth/reset-password', { token, newPassword });
    };

    const value = {
        currentUser,
        loading,
        login,
        register,
        logout,
        forgotPassword,
        resetPassword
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
