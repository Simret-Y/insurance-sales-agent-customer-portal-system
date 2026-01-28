import React, { useState } from "react";
import api from "../../services/api";
import Card from "../../components/common/Card";
import { ShieldCheckIcon, QrCodeIcon } from "@heroicons/react/24/outline";
import { toast } from "react-toastify";

const SecuritySettings = () => {
    const [qrCode, setQrCode] = useState(null);
    const [code, setCode] = useState("");
    const [step, setStep] = useState(1);
    const [enabled, setEnabled] = useState(false);

    const startSetup = async () => {
        try {
            const res = await api.post("/auth/2fa/setup");
            setQrCode(res.data.qrCode);
            setStep(2);
        } catch (error) {
            toast.error("Failed to start 2FA setup");
        }
    };

    const verifySetup = async () => {
        try {
            await api.post("/auth/2fa/verify", { code });
            toast.success("2FA Enabled Successfully!");
            setEnabled(true);
            setStep(3);
        } catch (error) {
            toast.error("Invalid Code. Try again.");
        }
    };

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-gray-900">Security Settings</h1>

            <Card className="p-6">
                <div className="flex items-center gap-4 mb-6">
                    <div className="p-3 bg-indigo-100 rounded-full">
                        <ShieldCheckIcon className="h-8 w-8 text-indigo-600" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold">Two-Factor Authentication</h3>
                        <p className="text-gray-500">Secure your account with TOTP (Google Authenticator).</p>
                    </div>
                </div>

                {enabled ? (
                    <div className="bg-green-50 p-4 rounded-lg flex items-center gap-3 text-green-700 font-bold">
                        <ShieldCheckIcon className="h-6 w-6" />
                        2FA is currently ENABLED.
                    </div>
                ) : (
                    <div>
                        {step === 1 && (
                            <button
                                onClick={startSetup}
                                className="px-4 py-2 bg-primary-600 text-white rounded-lg font-bold hover:bg-primary-700"
                            >
                                Enable 2FA
                            </button>
                        )}

                        {step === 2 && (
                            <div className="space-y-4">
                                <p className="text-sm font-bold text-gray-700">1. Scan this QR Code with your Authenticator App:</p>
                                <div className="bg-white p-4 border rounded-lg inline-block">
                                    <img src={qrCode} alt="2FA QR Code" />
                                </div>

                                <p className="text-sm font-bold text-gray-700 mt-4">2. Enter the 6-digit code:</p>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={code}
                                        onChange={(e) => setCode(e.target.value)}
                                        placeholder="123456"
                                        className="border rounded-lg px-4 py-2 w-40 tracking-widest font-mono text-center"
                                        maxLength={6}
                                    />
                                    <button
                                        onClick={verifySetup}
                                        className="px-4 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700"
                                    >
                                        Verify & Enable
                                    </button>
                                </div>
                            </div>
                        )}

                        {step === 3 && (
                            <button className="px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50">
                                Disable 2FA
                            </button>
                        )}
                    </div>
                )}
            </Card>

            <Card className="p-6">
                <h3 className="text-lg font-bold mb-4">Login History</h3>
                <div className="text-center text-gray-500 py-4 italic">
                    No recent suspicious activity.
                </div>
            </Card>
        </div>
    );
};

export default SecuritySettings;
