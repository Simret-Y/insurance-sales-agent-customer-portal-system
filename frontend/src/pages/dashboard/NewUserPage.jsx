import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import { toast } from "react-toastify";
import { UserPlusIcon, ArrowLeftIcon, ShieldCheckIcon } from "@heroicons/react/24/outline";
import { useAuth } from "../../context/AuthContext";

const NewUserPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const isAgent = user?.role === 'agent';

    const [loading, setLoading] = useState(false);
    const [file, setFile] = useState(null);
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        role: isAgent ? "customer" : "customer"
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const data = new FormData();
        data.append("fullName", formData.fullName);
        data.append("email", formData.email);
        data.append("phone", formData.phone);
        data.append("password", formData.password);
        data.append("role", formData.role);

        if (file) {
            data.append("profilePicture", file);
        } else {
            // User requested it to be required for everyone.
            toast.error("Profile photo is required.");
            setLoading(false);
            return;
        }

        try {
            await api.post("/admin/users", data);
            toast.success("User created successfully!");
            navigate("/dashboard");
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to create user");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto pb-12">
            <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-gray-900 font-medium mb-6">
                <ArrowLeftIcon className="h-4 w-4 mr-2" />
                Back
            </button>

            <h1 className="text-3xl font-bold text-gray-900 mb-2 font-heading">Onboard New Stakeholder</h1>
            <p className="text-gray-500 mb-8 font-sans">Create a new account for customers, agents, or internal staff.</p>

            <Card className="p-8 shadow-xl border-t-4 border-primary-600">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input
                            label="Full Name"
                            name="fullName"
                            placeholder="e.g. Abebe Bikila"
                            value={formData.fullName}
                            onChange={handleChange}
                            required
                        />
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">System Role</label>
                            <select
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
                                disabled={isAgent}
                                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 bg-white disabled:bg-gray-100 disabled:text-gray-500"
                            >
                                <option value="customer">Customer / Policy Holder</option>
                                {!isAgent && (
                                    <>
                                        <option value="agent">Insurance Agent</option>
                                        <option value="claim_officer">Claim Officer</option>
                                        <option value="underwriter">Underwriter</option>
                                        <option value="finance_manager">Finance Manager</option>
                                        <option value="admin">Administrator</option>
                                    </>
                                )}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input
                            label="Email Address"
                            type="email"
                            name="email"
                            placeholder="email@tsehay.com"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                        <Input
                            label="Phone Number"
                            name="phone"
                            placeholder="+251 ..."
                            value={formData.phone}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div>
                        <Input
                            label="Initial Password"
                            type="password"
                            name="password"
                            placeholder="Min 8 characters"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                        <p className="text-[10px] text-gray-400 mt-1 italic">*The user will be prompted to change this upon their first login if 2FA is enabled.</p>
                    </div>

                    <div className="flex flex-col items-center p-6 bg-slate-50 rounded-xl border-2 border-dashed border-gray-200">
                        <label className="block text-sm font-bold text-gray-700 mb-4">Profile Photo (Required)</label>
                        <div className="relative group">
                            <div className="h-32 w-32 rounded-full overflow-hidden border-4 border-white shadow-lg bg-gray-200 flex items-center justify-center">
                                {file ? (
                                    <img src={URL.createObjectURL(file)} alt="Preview" className="h-full w-full object-cover" />
                                ) : (
                                    <UserPlusIcon className="h-16 w-16 text-gray-400" />
                                )}
                            </div>
                            <label htmlFor="user-photo" className="absolute bottom-0 right-0 p-2 bg-primary-600 text-white rounded-full shadow-lg cursor-pointer hover:bg-primary-700 transition-all">
                                <UserPlusIcon className="h-4 w-4" />
                            </label>
                            <input
                                id="user-photo"
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="hidden"
                            />
                        </div>
                        <p className="text-xs text-gray-500 mt-4">Select a clear identification photo.</p>
                    </div>

                    <div className="pt-6 border-t border-gray-50 flex items-center justify-between">
                        <div className="flex items-center text-emerald-600 text-xs font-bold gap-2">
                            <ShieldCheckIcon className="h-5 w-5" />
                            Pre-verified Account
                        </div>
                        <Button type="submit" isLoading={loading} className="px-10 py-3 shadow-lg">
                            <UserPlusIcon className="h-5 w-5 mr-2" />
                            Create Account
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
};

export default NewUserPage;
