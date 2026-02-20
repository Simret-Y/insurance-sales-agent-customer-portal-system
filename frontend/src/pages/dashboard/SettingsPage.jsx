import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import { UserCircleIcon, KeyIcon, BellIcon, CheckCircleIcon, CreditCardIcon, TrashIcon, PlusIcon, ShieldCheckIcon } from "@heroicons/react/24/outline";
import { toast } from "react-toastify";
import api, { BASE_URL } from "../../services/api";
import moment from "moment";

const SettingsPage = () => {
    const { user, updateUser } = useAuth();
    const [formData, setFormData] = useState({
        fullName: user?.fullName || "",
        phone: user?.phone || "",
        email: user?.email || "",
        bio: user?.bio || "",
        gender: user?.gender || "prefer_not_to_say",
        dateOfBirth: user?.dateOfBirth ? moment(user.dateOfBirth).format("YYYY-MM-DD") : "",
        address: {
            street: user?.address?.street || "",
            city: user?.address?.city || "",
            state: user?.address?.state || "",
            country: user?.address?.country || "Ethiopia"
        },
        bankAccount: {
            bankName: user?.bankAccount?.bankName || "",
            accountNumber: user?.bankAccount?.accountNumber || "",
            accountHolderName: user?.bankAccount?.accountHolderName || ""
        }
    });

    const [profileImage, setProfileImage] = useState(null);
    const [preview, setPreview] = useState(user?.profilePicture?.url ? (user.profilePicture.url.startsWith('http') ? user.profilePicture.url : `${BASE_URL.replace('/api', '')}${user.profilePicture.url}`) : null);

    const [isSaving, setIsSaving] = useState(false);
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name.includes(".")) {
            const [parent, child] = name.split(".");
            setFormData({
                ...formData,
                [parent]: { ...formData[parent], [child]: value }
            });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProfileImage(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleChangePassword = async () => {
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error("New passwords do not match");
            return;
        }

        setIsSaving(true);
        try {
            const res = await api.put(`/users/${user._id}/change-password`, {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword,
                confirmPassword: passwordData.confirmPassword
            });
            if (res.data.success) {
                toast.success("Password changed successfully");
                setShowPasswordForm(false);
                setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" });
            }
        } catch (error) {
            console.error(error);
            const errorMsg = error.response?.data?.errors?.[0]?.msg
                || error.response?.data?.message
                || "Failed to change password";
            toast.error(errorMsg);
        } finally {
            setIsSaving(false);
        }
    };

    const handleSaveProfile = async () => {
        setIsSaving(true);
        try {
            const data = new FormData();
            data.append("fullName", formData.fullName);
            data.append("phone", formData.phone);
            data.append("bio", formData.bio);
            data.append("gender", formData.gender);
            data.append("dateOfBirth", formData.dateOfBirth);
            data.append("address", JSON.stringify(formData.address));
            data.append("bankAccount", JSON.stringify(formData.bankAccount));

            if (profileImage) {
                data.append("profilePicture", profileImage);
            }

            const res = await api.put("/users/profile", data);

            if (res.data.success) {
                toast.success("Profile updated successfully!");
                updateUser(res.data.user);
                // Force update the local preview with the server URL after successful upload
                if (res.data.user.profilePicture?.url) {
                    setPreview(res.data.user.profilePicture.url.startsWith('http') ? res.data.user.profilePicture.url : `${BASE_URL.replace('/api', '')}${res.data.user.profilePicture.url}?t=${Date.now()}`);
                }
            }
        } catch (error) {
            console.error("Profile update error:", error);
            const errMsg = error.response?.data?.message ||
                (error.response?.data?.errors && error.response.data.errors[0]?.msg) ||
                "Failed to update profile.";
            toast.error(errMsg);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="font-sans max-w-4xl mx-auto pb-12">
            <h1 className="text-3xl font-bold text-gray-900 mb-8 font-heading">Account Settings</h1>

            <div className="space-y-6">
                {/* Profile Section */}
                <Card className="p-8">
                    <div className="flex items-center gap-4 mb-6">
                        <UserCircleIcon className="h-8 w-8 text-primary-600" />
                        <h2 className="text-xl font-bold text-gray-900">Profile Information</h2>
                    </div>

                    <div className="mb-6 flex items-center gap-6">
                        <div className="relative">
                            <div className="h-24 w-24 rounded-full overflow-hidden border-4 border-gray-100 bg-gray-200">
                                {preview ? (
                                    <img src={preview} alt="Profile" className="h-full w-full object-cover" />
                                ) : (
                                    <div className="h-full w-full flex items-center justify-center text-3xl font-bold text-gray-400">
                                        {user?.fullName?.charAt(0)}
                                    </div>
                                )}
                            </div>
                            <label htmlFor="profile-upload" className="absolute bottom-0 right-0 p-1.5 bg-primary-600 rounded-full text-white cursor-pointer hover:bg-primary-700 shadow-md">
                                <PlusIcon className="h-4 w-4" />
                            </label>
                            <input
                                id="profile-upload"
                                type="file"
                                className="hidden"
                                accept="image/*"
                                onChange={handleImageChange}
                            />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg text-gray-900">Profile Photo</h3>
                            <p className="text-sm text-gray-500">Upload a professional photo.</p>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                            <input
                                type="text"
                                name="fullName"
                                placeholder="John Doe"
                                value={formData.fullName}
                                onChange={handleChange}
                                className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-primary-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                            <input
                                type="email"
                                name="email"
                                placeholder="john@example.com"
                                value={formData.email}
                                disabled
                                className="w-full p-3 border rounded-lg bg-gray-100 cursor-not-allowed text-gray-500"
                            />
                            <p className="text-xs text-gray-400 mt-1">Contact support to change email.</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-primary-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                            <select
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                                className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-primary-500 outline-none"
                            >
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                                <option value="prefer_not_to_say">Prefer not to say</option>
                            </select>
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                            <textarea
                                name="bio"
                                rows="3"
                                value={formData.bio}
                                onChange={handleChange}
                                className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-primary-500 outline-none"
                                placeholder="Tell us about yourself..."
                            ></textarea>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                            <input
                                type="text"
                                name="address.city"
                                value={formData.address.city}
                                onChange={handleChange}
                                className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-primary-500 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
                            <input
                                type="text"
                                name="address.country"
                                value={formData.address.country}
                                onChange={handleChange}
                                className="w-full p-3 border rounded-lg bg-gray-100 capitalize text-gray-500"
                                disabled
                            />
                        </div>
                    </div>
                    <div className="mt-8 flex justify-end">
                        <Button onClick={handleSaveProfile} disabled={isSaving}>
                            {isSaving ? "Saving..." : "Save Profile Information"}
                        </Button>
                    </div>
                </Card>

                {/* Payout Details Section */}
                <Card className="p-8">
                    <div className="flex items-center gap-4 mb-6">
                        <CreditCardIcon className="h-8 w-8 text-primary-600" />
                        <h2 className="text-xl font-bold text-gray-900">Payout Details</h2>
                    </div>
                    <p className="text-sm text-gray-500 mb-6">Enter your primary bank account where you wish to receive payouts (Commissions, Rewards, or Claims).</p>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Account Holder Name</label>
                            <input
                                type="text"
                                name="bankAccount.accountHolderName"
                                placeholder="Full Name (as it appears on your bank book)"
                                value={formData.bankAccount.accountHolderName}
                                onChange={handleChange}
                                className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-primary-500 outline-none font-bold"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Bank Name</label>
                            <select
                                name="bankAccount.bankName"
                                value={formData.bankAccount.bankName}
                                onChange={handleChange}
                                className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-primary-500 outline-none"
                            >
                                <option value="">Select Bank</option>
                                <option value="CBE">Commercial Bank of Ethiopia (CBE)</option>
                                <option value="Dashen">Dashen Bank</option>
                                <option value="Awash">Awash Bank</option>
                                <option value="Abyssinia">Bank of Abyssinia</option>
                                <option value="Wegagen">Wegagen Bank</option>
                                <option value="Hibret">Hibret Bank</option>
                                <option value="CBO">Cooperative Bank of Oromia</option>
                                <option value="Nib">Nib International Bank</option>
                                <option value="Telebirr">Telebirr Wallet</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Account Number / Wallet ID</label>
                            <input
                                type="text"
                                name="bankAccount.accountNumber"
                                placeholder="Enter account number"
                                value={formData.bankAccount.accountNumber}
                                onChange={handleChange}
                                className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-primary-500 outline-none font-mono"
                            />
                        </div>
                    </div>
                    <div className="mt-8 flex justify-end">
                        <Button onClick={handleSaveProfile} disabled={isSaving}>
                            {isSaving ? "Saving..." : "Save Payout Details"}
                        </Button>
                    </div>
                </Card>

                {/* Security Section */}
                <Card className="p-8">
                    <div className="flex items-center gap-4 mb-6">
                        <KeyIcon className="h-8 w-8 text-primary-600" />
                        <h2 className="text-xl font-bold text-gray-900">Security</h2>
                    </div>
                    <div className="space-y-4">
                        <div className="p-4 border border-indigo-100 rounded-xl bg-indigo-50 mb-4">
                            <div className="flex justify-between items-center">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <div className="p-1 bg-indigo-200 rounded">
                                            <ShieldCheckIcon className="h-5 w-5 text-indigo-700" />
                                        </div>
                                        <h3 className="font-bold text-indigo-900">Two-Factor Authentication</h3>
                                    </div>
                                    <p className="text-sm text-indigo-700 mt-1 pl-9">
                                        Secure your account with Google Authenticator.
                                    </p>
                                </div>
                                <Link to="/dashboard/security" className="px-4 py-2 bg-indigo-600 text-white text-sm font-bold rounded-lg hover:bg-indigo-700 flex items-center">
                                    Manage 2FA
                                </Link>
                            </div>
                        </div>

                        <div className="p-4 border border-gray-100 rounded-xl bg-gray-50">
                            <div className="flex justify-between items-center mb-4">
                                <div>
                                    <h3 className="font-bold text-gray-900">Change Password</h3>
                                    <p className="text-sm text-gray-500">Ensure your account uses a long, random password to stay secure.</p>
                                </div>
                                {!showPasswordForm && (
                                    <Button variant="outline" onClick={() => setShowPasswordForm(true)}>Update</Button>
                                )}
                            </div>

                            {showPasswordForm && (
                                <div className="space-y-4 mt-4 border-t border-gray-200 pt-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                                        <input
                                            type="password"
                                            placeholder="Enter current password"
                                            value={passwordData.currentPassword}
                                            onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                            className="w-full p-2 border rounded-lg"
                                        />
                                    </div>
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                                            <input
                                                type="password"
                                                placeholder="Enter new password"
                                                value={passwordData.newPassword}
                                                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                                className="w-full p-2 border rounded-lg"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                                            <input
                                                type="password"
                                                placeholder="Confirm new password"
                                                value={passwordData.confirmPassword}
                                                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                                className="w-full p-2 border rounded-lg"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex justify-end gap-2">
                                        <Button variant="ghost" onClick={() => setShowPasswordForm(false)}>Cancel</Button>
                                        <Button onClick={handleChangePassword} disabled={isSaving}>
                                            {isSaving ? "Updating..." : "Update Password"}
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default SettingsPage;
