import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import Input from "../../components/common/Input";
import { toast } from "react-toastify";
import { EnvelopeIcon, PhoneIcon, ArrowPathIcon } from "@heroicons/react/24/outline";

const VerifyRegistrationPage = () => {
    const { verifyRegistration, resendOTP } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [emailOTP, setEmailOTP] = useState("");
    const [countdown, setCountdown] = useState(60); // 60 seconds initial countdown

    // Get registration info from navigation state
    const userId = location.state?.userId;
    const email = location.state?.email;
    const phone = location.state?.phone;

    // Handle countdown timer
    useEffect(() => {
        let timer;
        if (countdown > 0) {
            timer = setTimeout(() => setCountdown(countdown - 1), 1000);
        }
        return () => clearTimeout(timer);
    }, [countdown]);

    // Redirect if no userId (someone trying to access the page directly)
    if (!userId) {
        return <Navigate to="/register" replace />;
    }

    const handleVerify = async (e) => {
        e.preventDefault();

        if (emailOTP.length !== 6) {
            toast.error("Please enter the 6-digit code sent to your email.");
            return;
        }

        setLoading(true);
        const result = await verifyRegistration({ userId, emailOTP });
        setLoading(false);

        if (result.success) {
            toast.success("Account verified! Welcome to Tsehay Insurance.");
            navigate("/dashboard");
        } else {
            toast.error(result.message);
        }
    };

    const handleResend = async () => {
        if (countdown > 0) return;

        setResending(true);
        const result = await resendOTP(userId);
        setResending(false);

        if (result.success) {
            toast.success("New verification code sent to your email!");
            setCountdown(60); // Reset countdown to 60 seconds
        } else {
            toast.error(result.message);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center pt-40 pb-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
            <Card className="max-w-md w-full p-8 shadow-xl border-t-4 border-primary-600">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-900">Verify Your Account</h2>
                    <p className="mt-4 text-sm text-gray-600 leading-relaxed">
                        We've sent a 6-digit verification code to your email.
                    </p>
                </div>

                <form onSubmit={handleVerify} className="space-y-6">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <EnvelopeIcon className="h-5 w-5 text-primary-600" />
                            <label className="block text-sm font-bold text-gray-700">Email Code</label>
                        </div>
                        <p className="text-xs text-gray-500 mb-3 ml-7">Sent to {email}</p>
                        <Input
                            placeholder="Enter 6-digit code"
                            type="text"
                            maxLength={6}
                            value={emailOTP}
                            onChange={(e) => setEmailOTP(e.target.value.replace(/\D/g, ''))}
                            className="text-center text-2xl tracking-[0.5em] font-bold"
                            required
                        />
                    </div>

                    <div className="pt-4">
                        <Button
                            type="submit"
                            variant="primary"
                            className="w-full h-12 text-lg font-bold shadow-lg shadow-primary-500/25"
                            isLoading={loading}
                        >
                            Complete Verification
                        </Button>
                    </div>
                </form>

                <div className="mt-8 text-center">
                    <p className="text-sm text-gray-500 mb-3">Didn't receive the code?</p>
                    <button
                        onClick={handleResend}
                        disabled={resending || countdown > 0}
                        className="inline-flex items-center gap-2 text-primary-600 font-bold hover:text-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {resending ? (
                            <ArrowPathIcon className="h-5 w-5 animate-spin" />
                        ) : (
                            <ArrowPathIcon className="h-5 w-5" />
                        )}
                        {countdown > 0 ? `Resend in ${countdown}s` : "Resend Verification Code"}
                    </button>
                </div>
            </Card>
        </div>
    );
};

export default VerifyRegistrationPage;
