import React from "react";
import { Link } from "react-router-dom";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import { CheckIcon } from "@heroicons/react/24/solid";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext";

const products = [
    {
        id: "motor",
        title: "Motor Insurance",
        subtitle: "Comprehensive & Third-party protection",
        price: "Min. 2K Birr",
        features: [
            "Comprehensive Coverage",
            "Third-party Liability",
            "Theft & Fire Protection",
            "Fast Claim Processing",
            "National Coverage"
        ],
        recommended: true
    },
    {
        id: "property",
        title: "Property & Fire",
        subtitle: "Secure your home and business",
        price: "From 3.5K Birr",
        features: [
            "Fire & Allied Perils",
            "House-owners & House-holders",
            "Natural Disaster Cover",
            "Burglary Protection",
            "Business Interruption"
        ],
        recommended: false
    },
    {
        id: "engineering",
        title: "Engineering",
        subtitle: "Technical risk protection",
        price: "Project Specific",
        features: [
            "Contractor\\'s All Risks (CAR)",
            "Erection All Risks (EAR)",
            "Machinery Breakdown",
            "Electronic Equipment",
            "Boiler & Pressure Vessel"
        ],
        recommended: false
    },
    {
        id: "medical",
        title: "Health & Accident",
        subtitle: "Personalized wellbeing plans",
        price: "From 1.2K Birr",
        features: [
            "Medical (Inpatient & Outpatient)",
            "Personal Accident (GPA)",
            "Workmen\\'s Compensation",
            "Travel Health Insurance",
            "Diaspora Health Plans"
        ],
        recommended: false
    },
    {
        id: "pecuniary",
        title: "Pecuniary & Bonds",
        subtitle: "Financial security solutions",
        price: "Bond Dependent",
        features: [
            "Money Insurance",
            "Fidelity Guarantee",
            "Bid & Performance Bonds",
            "Plate Glass",
            "Professional Indemnity"
        ],
        recommended: false
    },
    {
        id: "life",
        title: "Life & Takaful",
        subtitle: "Long-term legacy planning",
        price: "Islamic Options",
        features: [
            "Term Life Assurance",
            "Group Life Plans",
            "Takaful (Islamic Insurance)",
            "Endowment Plans",
            "Mortgage Protection"
        ],
        recommended: false
    }
];

const ProductsPage = () => {
    const { user } = useAuth();
    return (
        <div className="bg-gray-50 min-h-screen py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4 font-heading">
                        Insurance Plans Designed for You
                    </h1>
                    <p className="text-xl text-gray-600">
                        Choose the perfect coverage to protect what matters most. Transparent pricing, no hidden fees.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {products.map((product, idx) => (
                        <motion.div
                            key={product.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                        >
                            <Card className={`h-full flex flex-col relative ${product.recommended ? 'ring-2 ring-primary-500 shadow-xl' : 'hover:shadow-lg transition-shadow'}`}>
                                {product.recommended && (
                                    <div className="absolute top-0 right-0 bg-primary-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg rounded-tr-lg uppercase">
                                        Most Popular
                                    </div>
                                )}

                                <div className="p-6 flex-grow">
                                    <h3 className="text-2xl font-bold text-gray-900">{product.title}</h3>
                                    <p className="text-gray-500 mt-1">{product.subtitle}</p>
                                    <div className="mt-6 mb-6">
                                        <span className="text-gray-500 font-bold uppercase tracking-widest text-[10px] block mb-1">Pricing Model</span>
                                        <span className="text-2xl font-black text-primary-900 leading-none">{product.price}</span>
                                        <span className="text-slate-400 text-xs block mt-1 font-medium italic">Subject to assessment</span>
                                    </div>

                                    <ul className="space-y-4 mb-8">
                                        {product.features.map((feature, i) => (
                                            <li key={i} className="flex items-start">
                                                <CheckIcon className="h-5 w-5 text-green-500 mr-2 flex-shrink-0" />
                                                <span className="text-gray-600">{feature}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>

                                <div className="p-6 bg-gray-50 rounded-b-xl mt-auto">
                                    <Link to={user ? `/dashboard/policies/new?product=${product.id}` : "/login"} state={{ product: product.id }}>
                                        <Button className="w-full justify-center" variant={product.recommended ? "primary" : "secondary"}>
                                            Get a Quote
                                        </Button>
                                    </Link>
                                </div>
                            </Card>
                        </motion.div>
                    ))}
                </div>

                {/* Comparison Section Feature Placeholder */}
                <div className="mt-24 bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                    <div className="md:flex items-center justify-between">
                        <div>
                            <h3 className="text-2xl font-bold text-gray-900 mb-2">Not sure what you need?</h3>
                            <p className="text-gray-600">Talk to one of our certified agents to find the best plan for your budget.</p>
                        </div>
                        <div className="mt-4 md:mt-0">
                            <Link to="/contact">
                                <Button variant="ghost">Contact Support &rarr;</Button>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductsPage;
