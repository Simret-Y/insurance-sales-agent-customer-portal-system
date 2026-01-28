import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import api from "../../services/api";
import { useNavigate } from "react-router-dom";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import { toast } from "react-toastify";
import MotorClaimForm from "../../components/features/claims/MotorClaimForm";
import MachineryClaimForm from "../../components/features/claims/MachineryClaimForm";
import CarrierClaimForm from "../../components/features/claims/CarrierClaimForm";
import WorkmenClaimForm from "../../components/features/claims/WorkmenClaimForm";
import { useAuth } from "../../context/AuthContext";
import { CreditCardIcon, ExclamationTriangleIcon } from "@heroicons/react/24/outline";

const NewClaimPage = () => {
    const { user, updateUser } = useAuth();
    const navigate = useNavigate();
    const [policies, setPolicies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [claimType, setClaimType] = useState("general");
    const { register, handleSubmit, formState: { errors }, watch } = useForm();

    const selectedPolicyId = watch("policyId");

    useEffect(() => {
        // Fetch user's active policies to select from
        api.get("/policies/my-policies")
            .then(res => {
                setPolicies(res.data.policies.filter(p => ['approved', 'active', 'expired', 'grace_period'].includes(p.status)));
            })
            .catch(err => {
                console.error("Failed to fetch policies:", err);
                toast.error("Failed to load your policies. Please try again.");
                setPolicies([]);
            });
    }, []);

    // Auto-select claim type based on policy product if possible
    useEffect(() => {
        if (selectedPolicyId) {
            const policy = policies.find(p => p._id === selectedPolicyId);
            if (policy) {
                const lob = policy.lineOfBusiness?.toLowerCase() || "";
                const pname = policy.productName?.toLowerCase() || "";

                if (lob === "motor" || pname.includes("motor")) setClaimType("motor");
                else if (lob === "property" || pname.includes("machinery") || pname.includes("cpm") || pname.includes("car")) setClaimType("machinery");
                else if (lob === "liability" || pname.includes("carrier") || pname.includes("transit")) setClaimType("carrier");
                else if (lob === "life" || lob === "health" || pname.includes("workmen") || pname.includes("accident")) setClaimType("workmen");
                else setClaimType("general");
            }
        }
    }, [selectedPolicyId, policies]);

    const onSubmit = async (data) => {
        // Validation: Ensure bank info exists
        if (!user?.bankAccount?.accountNumber && (!data.bankName || !data.accountNumber)) {
            toast.error("Please provide bank account details for settlement payouts.");
            document.getElementById('bank-details-section')?.scrollIntoView({ behavior: 'smooth' });
            return;
        }

        setLoading(true);

        try {
            // 1. If bank info was provided in this form, update the user profile first
            if (!user?.bankAccount?.accountNumber && data.bankName && data.accountNumber) {
                const bankUpdate = {
                    bankAccount: {
                        bankName: data.bankName,
                        accountNumber: data.accountNumber,
                        accountHolderName: data.accountHolderName || user.fullName
                    }
                };
                const profileRes = await api.put("/users/profile", bankUpdate);
                if (profileRes.data.success) {
                    updateUser(profileRes.data.user);
                }
            }

            const formData = new FormData();

            // Extracting specialized fields for customFields
            const baseFields = ["policyId", "incidentDate", "incidentLocation", "typeOfLoss", "estimatedLoss", "description", "documents", "signedForm", "bankName", "accountNumber", "accountHolderName"];
            const customFields = {};
            Object.keys(data).forEach(key => {
                if (!baseFields.includes(key)) {
                    customFields[key] = data[key];
                }
            });

            formData.append("policyId", data.policyId);
            formData.append("incidentDate", data.incidentDate);
            formData.append("incidentLocation", data.incidentLocation);
            formData.append("typeOfLoss", data.typeOfLoss || "accident");
            formData.append("estimatedLoss", data.estimatedLoss || 0);
            formData.append("incidentDescription", data.description);
            formData.append("incidentCategory", claimType === "general" ? "accident" : claimType);
            formData.append("metadata", JSON.stringify({ customFields }));

            if (data.documents && data.documents.length > 0) {
                for (let i = 0; i < data.documents.length; i++) {
                    formData.append("documents", data.documents[i]);
                }
            }

            if (data.signedForm && data.signedForm.length > 0) {
                formData.append("documents", data.signedForm[0]); // Categories this as a document too
            }

            const res = await api.post("/claims", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            toast.success("Claim submitted successfully!");
            navigate(`/dashboard/claims/${res.data.claim._id}`);
        } catch (error) {
            console.error("Claim Error:", error);
            toast.error(error.response?.data?.message || "Failed to submit claim");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-900 mb-2 font-heading">File a Claim</h1>
            <p className="text-gray-500 mb-8">Submit incident details and track your claim status.</p>
            <Card className="p-8 shadow-xl border-t-4 border-primary-600">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-10">
                    <div className="bg-slate-50 p-6 rounded-xl space-y-6">
                        <h2 className="text-xl font-bold text-slate-800">1. Basic Information</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Select Policy</label>
                                <select {...register("policyId", { required: "Policy is required" })} className="input-field w-full p-2.5 bg-white border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500">
                                    <option value="">-- Choose Policy --</option>
                                    {policies.map(p => (
                                        <option key={p._id} value={p._id}>{p.policyNumber} - {p.productName || p.lineOfBusiness} ({p.status})</option>
                                    ))}
                                </select>
                                {errors.policyId && <p className="text-red-500 text-xs mt-1">{errors.policyId.message}</p>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Claim Category</label>
                                <select
                                    value={claimType}
                                    onChange={(e) => setClaimType(e.target.value)}
                                    className="input-field w-full p-2.5 bg-white border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                                >
                                    <option value="general">General / Other</option>
                                    <option value="motor">Motor Accident</option>
                                    <option value="machinery">CPM & CAR (Machinery)</option>
                                    <option value="carrier">Carrier's Liability</option>
                                    <option value="workmen">Workmen's Compensation</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Input label="Date of Incident" type="date" {...register("incidentDate", { required: "Date is required" })} error={errors.incidentDate} />
                            <Input label="Incident Location" {...register("incidentLocation", { required: "Location is required" })} error={errors.incidentLocation} placeholder="e.g. Bole Road, Addis Ababa" />
                        </div>
                    </div>

                    <div className="bg-slate-50 p-6 rounded-xl">
                        <h2 className="text-xl font-bold text-slate-800 mb-6">2. Incident Details</h2>
                        {claimType === "motor" && <MotorClaimForm register={register} errors={errors} />}
                        {claimType === "machinery" && <MachineryClaimForm register={register} errors={errors} />}
                        {claimType === "carrier" && <CarrierClaimForm register={register} errors={errors} />}
                        {claimType === "workmen" && <WorkmenClaimForm register={register} errors={errors} />}

                        {claimType === "general" && (
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Type of Loss</label>
                                        <select {...register("typeOfLoss")} className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-2.5 border">
                                            <option value="collision">Collision</option>
                                            <option value="theft">Theft</option>
                                            <option value="fire">Fire</option>
                                            <option value="liability">Liability</option>
                                        </select>
                                    </div>
                                    <Input label="Estimated Loss Amount (ETB)" type="number" placeholder="e.g. 50000" {...register("estimatedLoss")} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Detailed Description</label>
                                    <textarea {...register("description", { required: "Description is required" })} rows={4} className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm border p-2.5" placeholder="Please describe what happened in detail..."></textarea>
                                    {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
                                </div>
                            </div>
                        )}

                        {claimType !== "general" && (
                            <div className="mt-8 pt-8 border-t border-slate-200">
                                <h4 className="text-md font-bold text-slate-700 mb-4">Loss Summary</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Input label="Estimated Loss Amount (ETB)" type="number" placeholder="e.g. 50000" {...register("estimatedLoss")} />
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Incident Summary</label>
                                        <textarea {...register("description", { required: "A brief summary is required" })} rows={2} className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm border p-2" placeholder="Summary of what happened..."></textarea>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="bg-slate-50 p-6 rounded-xl">
                        <h2 className="text-xl font-bold text-slate-800 mb-4">3. Evidence & Official Documentation</h2>
                        <div className="space-y-6">
                            <div className="p-4 bg-primary-50 rounded-lg border border-primary-100 flex items-center justify-between">
                                <div>
                                    <h4 className="font-bold text-primary-900">Official Notification Form</h4>
                                    <p className="text-sm text-primary-700">Download, fill, and sign the official {claimType} form details.</p>
                                </div>


                                <a
                                    href={`/forms/${claimType}_claim_template.pdf`}
                                    download
                                    className="bg-primary-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-primary-800 transition-colors"
                                >
                                    Download Template
                                </a>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1 font-bold">Upload Completed & Signed PDF Form</label>
                                <input
                                    type="file"
                                    accept=".pdf"
                                    {...register("signedForm")}
                                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-primary-100 file:text-primary-700 hover:file:bg-primary-200"
                                />
                            </div>

                            <div className="pt-4 border-t border-slate-200">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Other Evidence (Photos/Reports)</label>
                                <input type="file" multiple {...register("documents")} className="block w-full text-sm text-gray-500 file:mr-4 file:py-3 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-slate-200 file:text-slate-700 hover:file:bg-slate-300 cursor-pointer" />
                                <p className="text-xs text-slate-400 mt-2 italic">*Upload additional evidence such as damage photos, medical receipts, or police reports.</p>
                            </div>
                        </div>
                    </div>

                    {!user?.bankAccount?.accountNumber && (
                        <div id="bank-details-section" className="bg-orange-50 p-6 rounded-xl border border-orange-200">
                            <div className="flex items-start gap-3 mb-6">
                                <div className="p-2 bg-orange-100 rounded-lg">
                                    <CreditCardIcon className="h-6 w-6 text-orange-600" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-gray-900">4. Settlement Payout Information</h2>
                                    <p className="text-sm text-gray-600 mt-1">
                                        We noticed you haven't linked a bank account for payouts yet.
                                        Please provide details where receiving approved claim funds.
                                        <span className="block font-bold mt-1 text-orange-700 text-xs">These details will be saved to your profile for future use.</span>
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Bank Name</label>
                                    <select
                                        {...register("bankName", { required: "Bank name is required for payout" })}
                                        className="input-field w-full p-2.5 bg-white border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
                                    >
                                        <option value="">-- Select Bank --</option>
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
                                    {errors.bankName && <p className="text-red-500 text-xs mt-1">{errors.bankName.message}</p>}
                                </div>
                                <Input
                                    label="Account Number"
                                    placeholder="Enter account number"
                                    {...register("accountNumber", { required: "Account number is required" })}
                                    error={errors.accountNumber}
                                />
                                <div className="md:col-span-2">
                                    <Input
                                        label="Account Holder Name"
                                        placeholder="Full Name (as per bank records)"
                                        defaultValue={user?.fullName}
                                        {...register("accountHolderName", { required: "Account name is required" })}
                                        error={errors.accountHolderName}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-between items-center bg-slate-900 text-white p-6 rounded-2xl">
                        <p className="text-sm opacity-70">Please ensure all fields matching the official notification form are accurate.</p>
                        <Button type="submit" variant="secondary" className="px-10 py-3 text-lg font-black uppercase" isLoading={loading}>Submit Full Claim</Button>
                    </div>
                </form>
            </Card>
        </div>
    );
};

export default NewClaimPage;
