import React, { useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
    BriefcaseIcon,
    NewspaperIcon,
    ChartBarIcon,
    QuestionMarkCircleIcon,
    ShieldCheckIcon,
    DocumentTextIcon,
    ScaleIcon
} from "@heroicons/react/24/outline";

const CONTENT_MAP = {
    "careers": {
        title: "Join Our Team",
        icon: BriefcaseIcon,
        description: "Be part of Ethiopia\\'s fastest-growing insurance family.",
        sections: [
            {
                heading: "Why Work at Tsehay?",
                content: "At Tsehay Insurance, we believe our people are our greatest asset. We provide a dynamic work environment, continuous professional development, and the opportunity to make a real impact in the lives of our customers and the community."
            },
            {
                heading: "Current Openings",
                isJobs: true,
                jobs: [
                    { title: "Senior Underwriter", location: "Head Office", type: "Full-time" },
                    { title: "Branch Manager", location: "Semera", type: "Full-time" },
                    { title: "Marketing Officer", location: "Addis Ababa", type: "Contract" }
                ]
            }
        ]
    },
    "investors": {
        title: "Investor Relations",
        icon: ChartBarIcon,
        description: "Transparent governance and sustained value for our shareholders.",
        sections: [
            {
                heading: "Financial Highlights (2024/25)",
                content: "Our performance this fiscal year has been exemplary, with GWP reaching Birr 1.396 Billion and a profit after tax of Birr 202.9 Million. We remain committed to maximizing shareholder value through prudent investment and operational excellence."
            },
            {
                heading: "Shareholder Structure",
                content: "Tsehay Insurance S.C. is 100% Ethiopian owned, founded by 54 visionaries and now supported by over 296 shareholders nationwide."
            }
        ]
    },
    "press": {
        title: "Press & News",
        icon: NewspaperIcon,
        description: "The latest updates from the sun of Ethiopian insurance.",
        sections: [
            {
                heading: "New Headquarters Completion",
                content: "We are pleased to announce that our new state-of-the-art headquarters project near Bole Bridge is nearing completion, marking a new chapter in our corporate history."
            },
            {
                heading: "Digital Transformation",
                content: "Tsehay Insurance has successfully implemented its new Core Insurance System across 41 branches, enabling faster claims processing and digital policy management."
            }
        ]
    },
    "faqs": {
        title: "Frequently Asked Questions",
        icon: QuestionMarkCircleIcon,
        description: "Quick answers to your insurance queries.",
        sections: [
            {
                heading: "How do I file a claim?",
                content: "You can file a claim through our digital service center, via our mobile app, or by visiting any of our 43 branches. For emergencies, call our toll-free number 9844."
            },
            {
                heading: "How is my premium calculated?",
                content: "Premiums are calculated based on the risk profile, value of the asset insured, and the chosen coverage limits. We use standard industry metrics to ensure fairness and transparency."
            }
        ]
    },
    "privacy": {
        title: "Privacy Policy",
        icon: ShieldCheckIcon,
        description: "Protecting your personal and financial data.",
        sections: [
            {
                heading: "Data Collection",
                content: "We collect only the information necessary to provide and manage your insurance policies. Your data is protected by industry-standard encryption and strict internal controls."
            }
        ]
    },
    "terms": {
        title: "Terms of Service",
        icon: DocumentTextIcon,
        description: "The legal framework of our partnership.",
        sections: [
            {
                heading: "User Obligations",
                content: "By using our digital services, you agree to provide accurate information and maintain the confidentiality of your account credentials."
            }
        ]
    },
    "default": {
        title: "Information Center",
        icon: ShieldCheckIcon,
        description: "Supporting your insurance journey with information.",
        sections: [
            {
                heading: "Contact for Details",
                content: "For more specific information regarding this section, please contact our support team at 9844 or visit our head office."
            }
        ]
    }
};

const GenericPage = () => {
    const location = useLocation();
    const path = location.pathname.split("/").pop();
    const data = CONTENT_MAP[path] || CONTENT_MAP["default"];
    const Icon = data.icon;

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [location]);

    return (
        <div className="min-h-screen bg-white font-sans">
            {/* Page Header */}
            <div className="bg-primary-900 text-white pt-48 pb-24 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-800 to-primary-950 opacity-50"></div>
                <div className="max-w-7xl mx-auto px-4 relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="max-w-3xl"
                    >
                        <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full text-secondary-400 text-sm font-bold uppercase mb-6">
                            <Icon className="h-5 w-5" />
                            <span>Tsehay Information</span>
                        </div>
                        <h1 className="text-5xl md:text-6xl font-black font-heading mb-6">{data.title}</h1>
                        <p className="text-xl text-gray-300 leading-relaxed italic border-l-4 border-secondary-500 pl-6">
                            "{data.description}"
                        </p>
                    </motion.div>
                </div>
            </div>

            {/* Content Body */}
            <div className="max-w-7xl mx-auto px-4 py-20">
                <div className="grid lg:grid-cols-3 gap-16">
                    <div className="lg:col-span-2 space-y-16">
                        {data.sections.map((section, idx) => (
                            <section key={idx}>
                                <h2 className="text-3xl font-bold text-gray-900 mb-6 font-heading flex items-center gap-3">
                                    <span className="h-2 w-2 bg-secondary-500 rounded-full"></span>
                                    {section.heading}
                                </h2>
                                {section.isJobs ? (
                                    <div className="grid gap-4">
                                        {section.jobs.map((job, jIdx) => (
                                            <div key={jIdx} className="p-6 bg-gray-50 rounded-2xl border border-gray-100 flex justify-between items-center hover:bg-white hover:shadow-lg transition-all">
                                                <div>
                                                    <h4 className="font-bold text-gray-900">{job.title}</h4>
                                                    <p className="text-sm text-gray-500">{job.location} • {job.type}</p>
                                                </div>
                                                <button className="text-primary-600 font-bold text-sm hover:underline">Apply Now →</button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-gray-600 leading-relaxed text-lg text-justify">
                                        {section.content}
                                    </p>
                                )}
                            </section>
                        ))}
                    </div>

                    {/* Sidebar Support */}
                    <aside className="space-y-8">
                        <div className="bg-primary-900 rounded-3xl p-8 text-white shadow-2xl">
                            <h3 className="text-2xl font-bold mb-4 font-heading">Need Support?</h3>
                            <p className="text-gray-400 text-sm mb-8 leading-relaxed">
                                Our dedicated team is available to assist you with any inquiries or applications.
                            </p>
                            <div className="space-y-4 mb-8">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 bg-white/10 rounded-xl flex items-center justify-center">
                                        <QuestionMarkCircleIcon className="h-6 w-6 text-secondary-400" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">Toll Free</p>
                                        <p className="font-black text-xl">9844</p>
                                    </div>
                                </div>
                            </div>
                            <Link to="/contact">
                                <button className="w-full bg-secondary-600 hover:bg-secondary-700 text-white font-bold py-4 rounded-xl transition-colors">
                                    Send an Inquiry
                                </button>
                            </Link>
                        </div>

                        <div className="p-8 bg-gray-50 rounded-3xl border border-gray-100 italic text-gray-500 text-sm">
                            "The Sun Shines For All!"
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default GenericPage;
