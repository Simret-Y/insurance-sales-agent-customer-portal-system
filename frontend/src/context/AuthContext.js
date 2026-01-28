import React, { createContext, useState, useEffect, useContext } from "react";
import api from "../services/api";
import { jwtDecode } from "jwt-decode"; // Correct import for named export

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem("token");
            if (token) {
                try {
                    // Verify token validity locally first (expiry)
                    const decoded = jwtDecode(token);
                    if (decoded.exp * 1000 < Date.now()) {
                        logout();
                    } else {
                        // Ideally fetch fresh user data
                        const savedUser = JSON.parse(localStorage.getItem("user"));
                        setUser(savedUser);
                    }
                } catch (error) {
                    logout();
                }
            }
            setLoading(false);
        };
        checkAuth();
    }, []);

    const login = async (email, password) => {
        try {
            const response = await api.post("/auth/login", { email, password });
            const { token, ...userData } = response.data;

            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(userData));
            setUser(userData);
            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || "Login failed"
            };
        }
    };

    const register = async (userData) => {
        try {
            const response = await api.post("/auth/register", userData);

            // If token is present, auto-login (email verification disabled)
            if (response.data.token) {
                const { token, user: userInfo } = response.data;
                localStorage.setItem("token", token);
                localStorage.setItem("user", JSON.stringify(userInfo));
                setUser(userInfo);
                return {
                    success: true,
                    verificationRequired: false,
                    message: response.data.message
                };
            }

            // Legacy flow: verification required
            return {
                success: true,
                verificationRequired: response.data.verificationRequired,
                userId: response.data.userId,
                message: response.data.message
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || "Registration failed"
            };
        }
    };

    const verifyRegistration = async (verificationData) => {
        try {
            const response = await api.post("/auth/verify-registration", verificationData);
            const { token, user: userData } = response.data;

            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(userData));
            setUser(userData);
            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || "Verification failed"
            };
        }
    };

    const resendOTP = async (userId) => {
        try {
            const response = await api.post("/auth/resend-otp", { userId });
            return { success: true, message: response.data.message };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || "Resend failed"
            };
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
    };

    const updateUser = (userData) => {
        setUser(prevUser => {
            const updatedUser = { ...prevUser, ...userData };
            localStorage.setItem("user", JSON.stringify(updatedUser));
            return updatedUser;
        });
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, updateUser, verifyRegistration, resendOTP, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
