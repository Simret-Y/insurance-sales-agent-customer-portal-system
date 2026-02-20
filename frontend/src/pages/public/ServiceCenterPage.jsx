import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Button from "../../components/common/Button";
import {
    IdentificationIcon,
    DocumentCheckIcon,
    TruckIcon,
    PrinterIcon,
    ArrowDownTrayIcon,
    ArrowPathIcon,
    ExclamationTriangleIcon,
    CheckCircleIcon,
    ClockIcon,
    MagnifyingGlassIcon,
    MapPinIcon,
    GlobeAltIcon,
    PhoneIcon
} from "@heroicons/react/24/outline";
import branches from "../../data/branches";


const ServiceCenterPage = () => {
    const [activeTab, setActiveTab] = useState("id_cards");
    const [isFlipped, setIsFlipped] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [documentHistory] = useState([
        { id: "COI-882", type: "Certificate", date: "2024-05-12", status: "Expired" },
        { id: "ID-994", type: "ID Card", date: "2025-01-10", status: "Active" },
        { id: "COI-901", type: "Certificate", date: "2025-12-01", status: "Pending" },
    ]);

    const tabs = [
        { id: "id_cards", label: "Digital ID Cards", icon: IdentificationIcon, color: "text-primary-500" },
        { id: "coi", label: "Certificate of Insurance", icon: DocumentCheckIcon, color: "text-emerald-500" },
        { id: "roadside", label: "Roadside Assistance", icon: TruckIcon, color: "text-red-500" },
        { id: "branches", label: "Branch Network", icon: GlobeAltIcon, color: "text-secondary-500" },
        { id: "history", label: "Document Vault", icon: ClockIcon, color: "text-amber-500" },
    ];

    // Handle Document Generation Mock
    const handleGenerate = () => {
        setIsGenerating(true);
        setTimeout(() => setIsGenerating(false), 3000);
    };

    return (
        <div className="bg-[#f8fafc] dark:bg-secondary-950 min-h-screen pb-16 transition-colors duration-500 pt-32">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
                    <div>
                        <h1 className="text-4xl font-extrabold text-slate-900 font-heading tracking-tight">
                            Digital Service Center
                        </h1>
                        <p className="text-slate-500 mt-2 text-lg">
                            Manage your policy documentation and emergency services in real-time.
                        </p>
                    </div>
                    <div className="bg-white p-2 rounded-2xl shadow-sm border border-slate-200 flex gap-2">
                        <div className="flex items-center px-4 py-2 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-bold">
                            <CheckCircleIcon className="h-5 w-5 mr-2" />
                            System Online
                        </div>
                    </div>
                </div>

                <div className="grid lg:grid-cols-12 gap-10">
                    {/* Sidebar Navigation */}
                    <div className="lg:col-span-3 space-y-3">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all group ${activeTab === tab.id
                                    ? "bg-primary-900 text-white shadow-xl shadow-primary-900/20 translate-x-2"
                                    : "bg-white text-slate-600 hover:bg-slate-50 border border-slate-200"
                                    }`}
                            >
                                <div className="flex items-center font-bold">
                                    <tab.icon className={`h-6 w-6 mr-3 ${activeTab === tab.id ? "text-secondary-400" : tab.color}`} />
                                    {tab.label}
                                </div>
                                <div className={`h-2 w-2 rounded-full ${activeTab === tab.id ? "bg-secondary-400" : "bg-transparent"}`} />
                            </button>
                        ))}

                        <div className="mt-10 p-6 bg-gradient-to-br from-secondary-600 to-secondary-500 rounded-2xl text-white">
                            <h4 className="font-bold mb-2">Need a Physical Copy?</h4>
                            <p className="text-xs text-white/80 mb-4">Request a high-durability plastic ID card to be mailed to your address.</p>
                            <button className="w-full py-2 bg-white/20 backdrop-blur-md rounded-lg text-xs font-bold hover:bg-white/30 transition-all">
                                Order Physical Card
                            </button>
                        </div>
                    </div>

                    {/* Content Area */}
                    <div className="lg:col-span-9">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden"
                        >
                            {/* ID CARDS TAB */}
                            {activeTab === "id_cards" && (
                                <div className="p-8 md:p-12">
                                    <div className="flex justify-between items-center mb-10">
                                        <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Digital ID Management</h2>
                                        <button
                                            onClick={() => setIsFlipped(!isFlipped)}
                                            className="text-primary-600 dark:text-primary-400 flex items-center text-sm font-bold hover:underline"
                                        >
                                            <ArrowPathIcon className="h-4 w-4 mr-1" /> Flip Card
                                        </button>
                                    </div>

                                    <div className="grid lg:grid-cols-2 gap-16 items-center">
                                        {/* 3D CARD ANIMATION */}
                                        <div className="perspective-1000 h-64 w-full cursor-pointer" onClick={() => setIsFlipped(!isFlipped)}>
                                            <motion.div
                                                className="relative w-full h-full transition-all duration-500 preserve-3d"
                                                animate={{ rotateY: isFlipped ? 180 : 0 }}
                                            >
                                                {/* Front Side */}
                                                <div className="absolute inset-0 backface-hidden bg-primary-900 rounded-3xl p-8 text-white shadow-2xl overflow-hidden border-4 border-white/10">
                                                    <div className="absolute -right-10 -bottom-10 opacity-10">
                                                        <IdentificationIcon className="h-64 w-64" />
                                                    </div>
                                                    <div className="flex justify-between items-start relative z-10">
                                                        <div>
                                                            <div className="text-[10px] uppercase tracking-widest text-secondary-400 font-black">Insurance Provider</div>
                                                            <h3 className="text-2xl font-heading font-bold">TSEHAY</h3>
                                                        </div>
                                                        <div className="bg-emerald-500 text-[10px] font-bold px-3 py-1 rounded-full uppercase">Verified Active</div>
                                                    </div>
                                                    <div className="mt-12 relative z-10">
                                                        <div className="text-[10px] text-white/40 uppercase mb-1">Policy Holder</div>
                                                        <div className="text-xl font-bold tracking-tight">ABEBE BIKILA DESTA</div>
                                                    </div>
                                                    <div className="mt-6 flex justify-between items-end relative z-10">
                                                        <div>
                                                            <div className="text-[10px] text-white/40 uppercase mb-1">Policy Number</div>
                                                            <div className="font-mono text-lg">ET-902-88341-QA</div>
                                                        </div>
                                                        <div className="text-right">
                                                            <div className="text-[10px] text-white/40 uppercase mb-1">Expires</div>
                                                            <div className="font-bold">12 / 2026</div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Back Side */}
                                                <div className="absolute inset-0 backface-hidden bg-slate-800 rounded-3xl p-8 text-white shadow-2xl rotate-y-180 border-4 border-slate-700">
                                                    <div className="h-10 bg-slate-900 -mx-8 mb-6" />
                                                    <div className="space-y-4">
                                                        <div className="text-[10px] leading-relaxed text-slate-400 italic">
                                                            This card is a digital representation of insurance coverage as required by Ethiopian Transport Authority.
                                                            To verify validity, scan the QR code via the official Tsehay App.
                                                        </div>
                                                        <div className="flex justify-between items-center pt-4">
                                                            <div className="h-20 w-20 bg-white p-2 rounded-lg">
                                                                <div className="w-full h-full bg-slate-200 flex items-center justify-center text-slate-400 text-[8px]">QR CODE</div>
                                                            </div>
                                                            <div className="text-right">
                                                                <p className="text-[10px] text-slate-400 uppercase">Emergency Support</p>
                                                                <p className="text-lg font-bold">9844</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        </div>

                                        <div className="space-y-6">
                                            <div className="p-5 bg-primary-50 dark:bg-primary-900/20 rounded-2xl border border-primary-100 dark:border-primary-800">
                                                <h4 className="text-primary-900 dark:text-primary-100 font-bold mb-2 flex items-center">
                                                    <ExclamationTriangleIcon className="h-5 w-5 mr-2" />
                                                    Legal Notice
                                                </h4>
                                                <p className="text-xs text-primary-700 dark:text-primary-300 leading-relaxed">
                                                    Since Proclamation No. 12/2025, digital insurance IDs are legally equivalent to physical copies.
                                                    Ensure your phone is charged during traffic inspections.
                                                </p>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <Button className="w-full py-4 rounded-xl flex items-center justify-center gap-2">
                                                    <ArrowDownTrayIcon className="h-5 w-5" /> Save to Wallet
                                                </Button>
                                                <Button variant="outline" className="w-full py-4 rounded-xl flex items-center justify-center gap-2">
                                                    <PrinterIcon className="h-5 w-5" /> Print PDF
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* COI TAB WITH GENERATOR SIMULATION */}
                            {activeTab === "coi" && (
                                <div className="p-8 md:p-12">
                                    <div className="flex flex-col md:flex-row justify-between gap-8">
                                        <div className="flex-1 max-w-lg">
                                            <h2 className="text-2xl font-black text-slate-900 mb-2 uppercase">Certificate Generator</h2>
                                            <p className="text-slate-500 mb-8">Create a customized ACORD Certificate of Insurance for your vendors.</p>

                                            <form className="space-y-5">
                                                <div className="group">
                                                    <label className="block text-xs font-black text-slate-700 uppercase mb-2 group-focus-within:text-primary-600 transition-colors">Certificate Holder</label>
                                                    <input type="text" className="w-full bg-slate-50 border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all outline-none" placeholder="e.g. Ethiopian Airlines Group" />
                                                </div>
                                                <div>
                                                    <label className="block text-xs font-black text-slate-700 uppercase mb-2">Detailed Address</label>
                                                    <textarea className="w-full bg-slate-50 border-slate-200 rounded-xl p-4 focus:ring-2 focus:ring-primary-500 focus:bg-white h-32 transition-all outline-none" placeholder="Street, Building, City, Region"></textarea>
                                                </div>
                                                <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                                                    <div className="flex items-center h-5">
                                                        <input type="checkbox" className="h-5 w-5 rounded border-slate-300 text-primary-600 focus:ring-primary-500" />
                                                    </div>
                                                    <div className="text-sm">
                                                        <label className="font-bold text-slate-900">Include Umbrella Liability</label>
                                                        <p className="text-slate-500 text-xs">Adds ETB 10M additional liability coverage limit.</p>
                                                    </div>
                                                </div>
                                                <Button
                                                    onClick={handleGenerate}
                                                    disabled={isGenerating}
                                                    className="w-full py-5 text-lg font-black tracking-widest uppercase shadow-2xl shadow-primary-900/20"
                                                >
                                                    {isGenerating ? "Generating Secure Document..." : "Generate COI Now"}
                                                </Button>
                                            </form>
                                        </div>

                                        <div className="flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-3xl p-10 bg-slate-50/50">
                                            {isGenerating ? (
                                                <div className="text-center">
                                                    <div className="relative h-24 w-24 mx-auto mb-6">
                                                        <div className="absolute inset-0 border-4 border-slate-200 rounded-full" />
                                                        <div className="absolute inset-0 border-4 border-primary-600 rounded-full border-t-transparent animate-spin" />
                                                    </div>
                                                    <p className="font-bold text-slate-900">Securing Data...</p>
                                                    <p className="text-xs text-slate-400 mt-2">Authenticating with National Insurance Portal</p>
                                                </div>
                                            ) : (
                                                <div className="text-center">
                                                    <div className="h-20 w-20 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-6 border border-slate-200">
                                                        <DocumentCheckIcon className="h-10 w-10 text-slate-300" />
                                                    </div>
                                                    <h3 className="font-bold text-slate-900">Preview Unavailable</h3>
                                                    <p className="text-sm text-slate-500 mt-2 max-w-[200px] mx-auto">Fill out the form to generate a live preview of your certificate.</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* ROADSIDE TAB - EXPANDED */}
                            {activeTab === "roadside" && (
                                <div className="p-8 md:p-12 bg-slate-950 text-white min-h-[600px] relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-12 opacity-5">
                                        <TruckIcon className="h-96 w-96 text-white" />
                                    </div>

                                    <div className="relative z-10">
                                        <div className="flex items-center gap-3 mb-8">
                                            <div className="h-3 w-3 rounded-full bg-red-500 animate-ping" />
                                            <span className="text-red-500 font-black uppercase tracking-widest text-sm">Emergency Dispatch Active</span>
                                        </div>

                                        <h2 className="text-5xl font-black mb-6 leading-tight">Emergency <br />Assistance.</h2>
                                        <p className="text-slate-400 text-lg max-w-md mb-12">
                                            One-tap GPS dispatch. We'll find you anywhere in Addis Ababa and surrounding regions within 30 minutes.
                                        </p>

                                        <div className="grid md:grid-cols-3 gap-6 mb-12">
                                            {[
                                                { label: "Towing Service", icon: ArrowPathIcon },
                                                { label: "Fuel Delivery", icon: CheckCircleIcon },
                                                { label: "Tire Change", icon: ExclamationTriangleIcon }
                                            ].map((svc, i) => (
                                                <div key={i} className="bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-2xl hover:bg-white/10 transition-all cursor-pointer">
                                                    <svc.icon className="h-8 w-8 text-secondary-400 mb-4" />
                                                    <div className="font-bold">{svc.label}</div>
                                                </div>
                                            ))}
                                        </div>

                                        <div className="flex flex-col sm:flex-row gap-4">
                                            <a href="tel:9844" className="flex-1">
                                                <button className="w-full bg-red-600 hover:bg-red-700 text-white py-5 rounded-2xl font-black text-xl shadow-2xl shadow-red-600/40 transition-all">
                                                    Call Emergency (9844)
                                                </button>
                                            </a>
                                            <button className="flex-1 bg-white text-slate-900 py-5 rounded-2xl font-black text-xl hover:bg-slate-100 transition-all">
                                                Live Chat Support
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* BRANCHES TAB */}
                            {activeTab === "branches" && (
                                <div className="p-8 md:p-12">
                                    <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                                        <div>
                                            <h2 className="text-2xl font-black text-slate-900 uppercase">Find a Local Office</h2>
                                            <p className="text-slate-500 text-sm">43 Specialized branches across the nation.</p>
                                        </div>
                                        <div className="relative w-full md:w-72">
                                            <MagnifyingGlassIcon className="h-5 w-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                            <input
                                                type="text"
                                                placeholder="Search by name or location..."
                                                className="w-full bg-slate-100 border-none rounded-xl pl-12 pr-4 py-3 text-sm focus:ring-2 focus:ring-primary-500"
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    <div className="grid md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                                        {branches.filter(b =>
                                            b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                            b.location.toLowerCase().includes(searchQuery.toLowerCase())
                                        ).map((branch, idx) => (
                                            <a
                                                key={idx}
                                                href={branch.mapUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="block p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-white hover:shadow-md transition-all group"
                                            >
                                                <div className="flex justify-between items-start mb-2">
                                                    <h4 className="font-bold text-slate-900 group-hover:text-primary-600 transition-all">{branch.name} Branch</h4>
                                                    <span className="text-[10px] bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full font-black uppercase tracking-tighter">View on Map</span>
                                                </div>
                                                <p className="text-xs text-slate-500 mb-4">{branch.location}</p>
                                                <div className="flex items-center text-primary-600 font-bold text-sm">
                                                    <PhoneIcon className="h-4 w-4 mr-2" />
                                                    {branch.phone}
                                                </div>
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* HISTORY / VAULT TAB */}

                            {activeTab === "history" && (
                                <div className="p-8 md:p-12">
                                    <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                                        <h2 className="text-2xl font-black text-slate-900 uppercase">Document Vault</h2>
                                        <div className="relative w-full md:w-72">
                                            <MagnifyingGlassIcon className="h-5 w-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                            <input
                                                type="text"
                                                placeholder="Search documents..."
                                                className="w-full bg-slate-100 border-none rounded-xl pl-12 pr-4 py-3 text-sm focus:ring-2 focus:ring-primary-500"
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead>
                                                <tr className="border-b border-slate-100">
                                                    <th className="text-left py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Document</th>
                                                    <th className="text-left py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Type</th>
                                                    <th className="text-left py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Generated On</th>
                                                    <th className="text-left py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Status</th>
                                                    <th className="text-right py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Action</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {documentHistory.filter(d => d.id.includes(searchQuery)).map((doc) => (
                                                    <tr key={doc.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors group">
                                                        <td className="py-4">
                                                            <div className="font-bold text-slate-900">{doc.id}</div>
                                                        </td>
                                                        <td className="py-4">
                                                            <span className="text-slate-600 text-sm">{doc.type}</span>
                                                        </td>
                                                        <td className="py-4">
                                                            <span className="text-slate-600 text-sm">{doc.date}</span>
                                                        </td>
                                                        <td className="py-4">
                                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${doc.status === 'Active' ? 'bg-emerald-100 text-emerald-700' :
                                                                doc.status === 'Expired' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                                                                }`}>
                                                                {doc.status}
                                                            </span>
                                                        </td>
                                                        <td className="py-4 text-right">
                                                            <button className="p-2 text-slate-400 hover:text-primary-600 transition-colors">
                                                                <ArrowDownTrayIcon className="h-5 w-5" />
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </div>
                </div>
            </div>

            {/* CSS for 3D Flip */}
            <style jsx>{`
                .perspective-1000 { perspective: 1000px; }
                .preserve-3d { transform-style: preserve-3d; }
                .backface-hidden { backface-visibility: hidden; }
                .rotate-y-180 { transform: rotateY(180deg); }
            `}</style>
        </div>
    );
};

export default ServiceCenterPage;
