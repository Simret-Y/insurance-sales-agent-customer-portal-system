import React from "react";
import { Link } from "react-router-dom";
import Button from "../../components/common/Button";
import {
    ClipboardDocumentCheckIcon,
    CameraIcon,
    ClockIcon,
    CheckBadgeIcon
} from "@heroicons/react/24/outline";

const ClaimsInfoPage = () => {
    const steps = [
        {
            id: 1,
            title: "Report Incident",
            desc: "Log in to your portal and file a claim immediately after the incident.",
            icon: ClipboardDocumentCheckIcon
        },
        {
            id: 2,
            title: "Upload Evidence",
            desc: "Take clear photos of damage, police reports, and other relevant documents.",
            icon: CameraIcon
        },
        {
            id: 3,
            title: "Assessment",
            desc: "Our claim officers will review your submission and assess the damage.",
            icon: ClockIcon
        },
        {
            id: 4,
            title: "Approval & Payout",
            desc: "Once approved, you wil receive your payout directly to your bank account.",
            icon: CheckBadgeIcon
        }
    ];

    return (
        <div className="bg-white">
            {/* Hero */}
            <div className="bg-gray-900 py-16 sm:py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-4xl font-bold text-white mb-4">Hassle-Free Claims Process</h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                        We know accidents are stressful. That's why we've made our claims process simple, digital, and fast.
                    </p>
                    <div className="mt-8">
                        <Link to="/dashboard/claims/new">
                            <Button size="lg" variant="danger">File a Claim Now</Button>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Steps */}
            <div className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold text-gray-900">How It Works</h2>
                </div>

                <div className="grid md:grid-cols-4 gap-8 relative">
                    {/* Connector Line (Desktop) */}
                    <div className="hidden md:block absolute top-12 left-0 w-full h-0.5 bg-gray-200 -z-10"></div>

                    {steps.map((step) => (
                        <div key={step.id} className="relative bg-white p-6 pt-0 text-center">
                            <div className="w-24 h-24 mx-auto bg-white rounded-full flex items-center justify-center border-4 border-gray-100 mb-6">
                                <step.icon className="h-10 w-10 text-primary-600" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
                            <p className="text-gray-600 leading-relaxed">{step.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* FAQ */}
            <div className="bg-gray-50 py-20">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Frequently Asked Questions</h2>
                    <div className="space-y-6">
                        {[
                            { q: "How long does it take to process a claim?", a: "Simple claims are typically processed within 48 hours. Complex cases involving third parties may take up to 7 business days." },
                            { q: "What documents do I need?", a: "You'll need your policy number, a police report (for accidents), photos of the damage, and your ID." },
                            { q: "Can I track my claim status?", a: "Yes! Log in to your dashboard to see real-time updates on your claim progress." },
                        ].map((faq, i) => (
                            <div key={i} className="bg-white p-6 rounded-lg shadow-sm">
                                <h4 className="font-bold text-lg text-gray-900 mb-2">{faq.q}</h4>
                                <p className="text-gray-600">{faq.a}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ClaimsInfoPage;
