import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { PRODUCTS } from "../../data/products";
import { useAuth } from "../../context/AuthContext";
import { motion } from "framer-motion";
import { CheckCircleIcon, ArrowRightIcon } from "@heroicons/react/24/solid";
import Button from "../../components/common/Button";
import { toast } from "react-toastify";

// Helper to map URL to Config Key
const getProductKey = (path) => {
    const p = path.toLowerCase();
    if (p.includes("motorcycle")) return "auto"; // Motorcycle uses auto schema logic
    if (p.includes("yellow-card")) return "auto";
    if (p.includes("auto") || p.includes("motor")) return "auto";
    if (p.includes("renters")) return "home";
    if (p.includes("home")) return "home";
    if (p.includes("fire")) return "fire";
    if (p.includes("marine") || p.includes("transit")) return "marine-cargo";
    if (p.includes("engineering") || p.includes("car")) return "engineering";
    if (p.includes("bonds") || p.includes("fidelity") || p.includes("indemnity")) return "bonds";
    if (p.includes("money") || p.includes("plate-glass") || p.includes("cyber")) return "money";
    if (p.includes("life")) return "term-life";
    if (p.includes("health") || p.includes("accident") || p.includes("comp")) return "medical";
    if (p.includes("commercial")) return "motor-commercial";
    return "default";
};

const ProductPage = () => {
    const { "*": path } = useParams(); // Capture the catch-all dynamic path
    const navigate = useNavigate();
    const { user } = useAuth();

    // Determine product config
    const productKey = getProductKey(path || "");
    const product = PRODUCTS[productKey] || PRODUCTS["default"];
    const Icon = product.icon;

    // Form State
    const [formData, setFormData] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Initialize/Reset form on path change
    useEffect(() => {
        setFormData({});
        window.scrollTo(0, 0);
    }, [path]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!user) {
            toast.info("Please login to complete your quote.");
            navigate("/login", { state: { from: window.location.pathname } });
            return;
        }

        setIsSubmitting(true);

        try {
            // Determine API Endpoint based on category
            // For now, we use a universal quote endpoint we will create
            const payload = {
                productName: product.title,
                category: product.category,
                riskDetails: formData,
                requestDate: new Date()
            };

            // Simulating API Call
            const baseUrl = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
            const response = await fetch(`${baseUrl}/policies/quote`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (response.ok) {
                toast.success("Quote generated! Please confirm payment.");
                navigate(`/dashboard/policies/${data.policyId || data._id}`); // Redirect to policy details for payment
            } else {
                toast.error(data.message || "Failed to submit quote.");
            }

        } catch (error) {
            console.error("Quote Error:", error);
            toast.error("Something went wrong. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 font-sans">

            {/* Hero Section */}
            <div className="bg-primary-900 text-white pt-48 pb-24 relative overflow-hidden">
                {/* Abstract Background */}
                <div className="absolute top-0 right-0 w-1/2 h-full bg-primary-800/30 -skew-x-12 transform origin-top translate-x-32"></div>
                <div className="absolute bottom-0 left-0 w-1/3 h-full bg-primary-800/20 skew-x-12 transform origin-bottom -translate-x-16"></div>

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <div className="flex items-center gap-2 text-secondary-400 font-bold uppercase tracking-wider text-sm mb-4">
                            <Icon className="h-5 w-5" />
                            <span>{product.category} Insurance</span>
                        </div>
                        <h1 className="text-4xl md:text-6xl font-extrabold font-heading mb-6 leading-tight">
                            {product.title}
                        </h1>
                        <p className="text-xl text-gray-300 mb-8 leading-relaxed">
                            {product.description}
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4">
                            <Button size="lg" onClick={() => document.getElementById('quote-form').scrollIntoView({ behavior: 'smooth' })}>
                                Get a Quote
                            </Button>
                            <Link to="/contact">
                                <Button variant="outline" className="text-white border-white hover:bg-white/10 w-full sm:w-auto" size="lg">
                                    Talk to Agent
                                </Button>
                            </Link>
                        </div>
                    </motion.div>

                    {/* Benefits Card */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="bg-white/5 backdrop-blur-lg border border-white/10 p-8 rounded-2xl"
                    >
                        <h3 className="text-xl font-bold mb-6">Why Choose Tsehay?</h3>
                        <ul className="space-y-4">
                            {product.benefits.map((benefit, index) => (
                                <li key={index} className="flex items-start gap-3">
                                    <CheckCircleIcon className="h-6 w-6 text-secondary-400 flex-shrink-0" />
                                    <span className="text-gray-200">{benefit}</span>
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                </div>
            </div>

            {/* Dynamic Form Section */}
            <div id="quote-form" className="max-w-4xl mx-auto px-4 -mt-16 pb-24 relative z-20">
                <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12 border border-gray-100">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-bold text-gray-900 mb-2">Request Your Quote</h2>
                        <p className="text-gray-500">Fill out the details below to get a customized policy active today.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {product.formSchema.map((field) => (
                            <div key={field.id} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    {field.label}
                                </label>
                                {field.type === 'select' ? (
                                    <select
                                        name={field.id}
                                        required
                                        className="w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500 py-3"
                                        onChange={handleInputChange}
                                    >
                                        <option value="">Select...</option>
                                        {field.options.map(opt => (
                                            <option key={opt} value={opt}>{opt}</option>
                                        ))}
                                    </select>
                                ) : field.type === 'textarea' ? (
                                    <textarea
                                        name={field.id}
                                        rows={4}
                                        required
                                        className="w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500 py-3"
                                        placeholder={field.placeholder}
                                        onChange={handleInputChange}
                                    />
                                ) : (
                                    <input
                                        type={field.type}
                                        name={field.id}
                                        required
                                        className="w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500 py-3"
                                        placeholder={field.placeholder}
                                        onChange={handleInputChange}
                                    />
                                )}
                            </div>
                        ))}

                        <div className="md:col-span-2 mt-6">
                            <Button
                                type="submit"
                                className="w-full py-4 text-lg shadow-lg shadow-primary-500/30"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? "Processing..." : "Confirm and Pay"}
                                {!isSubmitting && <ArrowRightIcon className="h-5 w-5 ml-2 inline" />}
                            </Button>
                            <p className="text-xs text-center text-gray-400 mt-4">
                                By clicking submit, you agree to our Terms of Service and Privacy Policy.
                            </p>
                        </div>
                    </form>
                </div>
            </div>

            {/* Support Strip */}
            <div className="bg-gray-100 py-16">
                <div className="max-w-7xl mx-auto px-4 text-center">
                    <h3 className="text-2xl font-bold text-gray-900 mb-4">Have specific requirements?</h3>
                    <p className="text-gray-600 mb-8">Our corporate team can tailor a policy for complex risks.</p>
                    <div className="flex justify-center gap-6">
                        <a href="tel:9844">
                            <Button variant="outline" className="bg-white px-8">Call 9844</Button>
                        </a>
                        <Link to="/service">
                            <Button variant="ghost" className="px-8 font-bold border border-transparent hover:border-gray-300">Find a Branch</Button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductPage;
