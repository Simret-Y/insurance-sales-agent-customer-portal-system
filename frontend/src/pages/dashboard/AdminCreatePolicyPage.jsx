import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import { toast } from "react-toastify";
import {
    ArrowLeftIcon,
    ShieldCheckIcon,
    DocumentPlusIcon,
    CurrencyDollarIcon,
    CalendarDaysIcon
} from "@heroicons/react/24/outline";

const AdminCreatePolicyPage = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        productName: "",
        lineOfBusiness: "motor",
        description: "",
        coverageType: "comprehensive",
        basePremium: "",
        sumInsured: "",
        deductible: "",
        policyTerm: "12",
        features: ["Third Party Liability", "Own Damage Coverage"],
        exclusions: ["War and terrorism", "Nuclear risks"],
        eligibilityCriteria: "",
        maxAge: "65",
        minAge: "18",
        isActive: true
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    const handleArrayChange = (field, index, value) => {
        const newArray = [...formData[field]];
        newArray[index] = value;
        setFormData({ ...formData, [field]: newArray });
    };

    const addArrayItem = (field) => {
        setFormData({ ...formData, [field]: [...formData[field], ""] });
    };

    const removeArrayItem = (field, index) => {
        const newArray = formData[field].filter((_, i) => i !== index);
        setFormData({ ...formData, [field]: newArray });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const policyProduct = {
                productName: formData.productName,
                lineOfBusiness: formData.lineOfBusiness,
                description: formData.description,
                coverageType: formData.coverageType,
                pricing: {
                    basePremium: parseFloat(formData.basePremium),
                    currency: "ETB"
                },
                coverage: {
                    sumInsured: parseFloat(formData.sumInsured),
                    deductible: parseFloat(formData.deductible)
                },
                terms: {
                    policyTerm: parseInt(formData.policyTerm),
                    renewalOptions: ["Auto-renewal", "Manual renewal"]
                },
                features: formData.features.filter(f => f.trim() !== ""),
                exclusions: formData.exclusions.filter(e => e.trim() !== ""),
                eligibility: {
                    minAge: parseInt(formData.minAge),
                    maxAge: parseInt(formData.maxAge),
                    criteria: formData.eligibilityCriteria
                },
                isActive: formData.isActive,
                metadata: {
                    createdBy: "admin",
                    createdAt: new Date()
                }
            };

            await api.post("/admin/policy-products", policyProduct);
            toast.success("Policy product created successfully!");
            navigate("/dashboard");
        } catch (error) {
            console.error(error);
            toast.error(error.response?.data?.message || "Failed to create policy product");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto pb-12">
            <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-gray-900 font-medium mb-6">
                <ArrowLeftIcon className="h-4 w-4 mr-2" />
                Back to Dashboard
            </button>

            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2 font-heading flex items-center gap-3">
                    <DocumentPlusIcon className="h-8 w-8 text-primary-600" />
                    Create New Policy Product
                </h1>
                <p className="text-gray-500">Define a new insurance product that customers can purchase</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Information */}
                <Card className="p-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <ShieldCheckIcon className="h-5 w-5 text-primary-600" />
                        Product Details
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Product Name *</label>
                            <input
                                type="text"
                                name="productName"
                                value={formData.productName}
                                onChange={handleChange}
                                placeholder="e.g., Comprehensive Motor Insurance"
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Line of Business *</label>
                            <select
                                name="lineOfBusiness"
                                value={formData.lineOfBusiness}
                                onChange={handleChange}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                required
                            >
                                <option value="motor">Motor Insurance</option>
                                <option value="property">Property Insurance</option>
                                <option value="health">Health Insurance</option>
                                <option value="life">Life Insurance</option>
                                <option value="travel">Travel Insurance</option>
                                <option value="liability">Liability Insurance</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Coverage Type *</label>
                            <select
                                name="coverageType"
                                value={formData.coverageType}
                                onChange={handleChange}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                required
                            >
                                <option value="comprehensive">Comprehensive</option>
                                <option value="third_party">Third Party Only</option>
                                <option value="fire_theft">Fire & Theft</option>
                            </select>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="3"
                                placeholder="Detailed description of the policy coverage..."
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                required
                            />
                        </div>
                    </div>
                </Card>

                {/* Pricing & Coverage */}
                <Card className="p-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <CurrencyDollarIcon className="h-5 w-5 text-primary-600" />
                        Pricing & Coverage Limits
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Base Premium (ETB) *</label>
                            <input
                                type="number"
                                name="basePremium"
                                value={formData.basePremium}
                                onChange={handleChange}
                                placeholder="5000"
                                min="0"
                                step="0.01"
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Sum Insured (ETB) *</label>
                            <input
                                type="number"
                                name="sumInsured"
                                value={formData.sumInsured}
                                onChange={handleChange}
                                placeholder="500000"
                                min="0"
                                step="0.01"
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Deductible (ETB) *</label>
                            <input
                                type="number"
                                name="deductible"
                                value={formData.deductible}
                                onChange={handleChange}
                                placeholder="5000"
                                min="0"
                                step="0.01"
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                required
                            />
                        </div>
                    </div>
                </Card>

                {/* Terms & Eligibility */}
                <Card className="p-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                        <CalendarDaysIcon className="h-5 w-5 text-primary-600" />
                        Terms & Eligibility
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Policy Term (Months) *</label>
                            <select
                                name="policyTerm"
                                value={formData.policyTerm}
                                onChange={handleChange}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                required
                            >
                                <option value="6">6 Months</option>
                                <option value="12">12 Months</option>
                                <option value="24">24 Months</option>
                                <option value="36">36 Months</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Minimum Age *</label>
                            <input
                                type="number"
                                name="minAge"
                                value={formData.minAge}
                                onChange={handleChange}
                                min="0"
                                max="100"
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Maximum Age *</label>
                            <input
                                type="number"
                                name="maxAge"
                                value={formData.maxAge}
                                onChange={handleChange}
                                min="0"
                                max="100"
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Additional Eligibility Criteria</label>
                        <textarea
                            name="eligibilityCriteria"
                            value={formData.eligibilityCriteria}
                            onChange={handleChange}
                            rows="2"
                            placeholder="e.g., Valid driver's license required, vehicle must be less than 10 years old..."
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                        />
                    </div>
                </Card>

                {/* Features & Exclusions */}
                <Card className="p-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-6">Coverage Features & Exclusions</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">Coverage Features</label>
                            {formData.features.map((feature, index) => (
                                <div key={index} className="flex gap-2 mb-2">
                                    <input
                                        type="text"
                                        value={feature}
                                        onChange={(e) => handleArrayChange('features', index, e.target.value)}
                                        placeholder="e.g., 24/7 Roadside Assistance"
                                        className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeArrayItem('features', index)}
                                        className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                            <button
                                type="button"
                                onClick={() => addArrayItem('features')}
                                className="text-sm text-primary-600 hover:text-primary-700 font-medium mt-2"
                            >
                                + Add Feature
                            </button>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-3">Exclusions</label>
                            {formData.exclusions.map((exclusion, index) => (
                                <div key={index} className="flex gap-2 mb-2">
                                    <input
                                        type="text"
                                        value={exclusion}
                                        onChange={(e) => handleArrayChange('exclusions', index, e.target.value)}
                                        placeholder="e.g., Pre-existing conditions"
                                        className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => removeArrayItem('exclusions', index)}
                                        className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                            <button
                                type="button"
                                onClick={() => addArrayItem('exclusions')}
                                className="text-sm text-primary-600 hover:text-primary-700 font-medium mt-2"
                            >
                                + Add Exclusion
                            </button>
                        </div>
                    </div>
                </Card>

                {/* Status */}
                <Card className="p-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900">Product Status</h3>
                            <p className="text-sm text-gray-500 mt-1">Make this product available for customers to purchase</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input
                                type="checkbox"
                                name="isActive"
                                checked={formData.isActive}
                                onChange={handleChange}
                                className="sr-only peer"
                            />
                            <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-primary-600"></div>
                            <span className="ml-3 text-sm font-medium text-gray-900">
                                {formData.isActive ? 'Active' : 'Inactive'}
                            </span>
                        </label>
                    </div>
                </Card>

                {/* Submit */}
                <div className="flex justify-end gap-4">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => navigate(-1)}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={loading}
                        className="px-8"
                    >
                        {loading ? "Creating..." : "Create Policy Product"}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default AdminCreatePolicyPage;
