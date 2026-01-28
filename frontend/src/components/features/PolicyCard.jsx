import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import moment from "moment";
import { toast } from "react-toastify";
import {
    ShieldCheckIcon,
    ArrowPathIcon,
    DocumentArrowDownIcon,
    QrCodeIcon,
    CurrencyDollarIcon
} from "@heroicons/react/24/outline";

const PolicyCard = ({ policy }) => {
    const [isFlipped, setIsFlipped] = useState(false);
    const [showID, setShowID] = useState(false);

    // Color mapping based on Line of Business
    const getColors = (lob) => {
        switch (lob?.toLowerCase()) {
            case 'vehicle': return "from-indigo-600 to-indigo-800";
            case 'property': return "from-emerald-600 to-emerald-800";
            case 'health': return "from-rose-500 to-rose-700";
            default: return "from-slate-700 to-slate-900";
        }
    };

    const gradient = getColors(policy.lineOfBusiness);

    return (
        <div className="relative w-full h-[400px] perspective-1000 cursor-pointer group" onClick={() => { if (!showID) setIsFlipped(!isFlipped); }}>
            <motion.div
                initial={false}
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.6, type: "spring" }}
                className="w-full h-full relative preserve-3d"
            >
                {/* FRONT FACE */}
                <div className={`absolute inset-0 w-full h-full bg-gradient-to-br ${gradient} rounded-2xl p-6 text-white shadow-xl backface-hidden flex flex-col justify-between overflow-hidden z-0`}>
                    <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] pointer-events-none"></div>

                    <div className="relative z-10 flex justify-between items-start">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <ShieldCheckIcon className="h-6 w-6 text-white/80" />
                                <span className="font-bold tracking-widest text-[10px] opacity-80 uppercase">Tsehay Insurance</span>
                            </div>
                            <h3 className="text-2xl font-bold font-heading capitalize outline-none">{policy.productName}</h3>
                        </div>
                        {policy.status === 'active' && (
                            <span className="bg-emerald-400 text-white px-3 py-1 rounded-full text-[10px] font-bold border-2 border-white/20 uppercase tracking-widest shadow-lg">
                                Active
                            </span>
                        )}
                        {policy.status === 'pending_payment' && (
                            <span className="bg-orange-500 text-white px-3 py-1 rounded-full text-[10px] font-bold border-2 border-white/20 uppercase tracking-widest animate-pulse shadow-lg">
                                Pending
                            </span>
                        )}
                        {policy.status === 'under_review' && (
                            <span className="bg-blue-500 text-white px-3 py-1 rounded-full text-[10px] font-bold border-2 border-white/20 uppercase tracking-widest animate-pulse shadow-lg">
                                Under Review
                            </span>
                        )}
                    </div>

                    <div className="relative z-10 grid grid-cols-2 gap-4 mt-auto">
                        <div>
                            <p className="text-[10px] uppercase font-bold opacity-80 mb-0.5">Policy Number</p>
                            <p className="font-mono text-lg font-bold">{policy.policyNumber || "PENDING-001"}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] uppercase font-bold opacity-80 mb-0.5">Expires</p>
                            <p className="font-bold text-lg">{moment(policy.expiryDate).format("MM/DD/YY")}</p>
                        </div>
                    </div>
                </div>

                {/* BACK FACE */}
                <div className="absolute inset-0 w-full h-full bg-white rounded-2xl p-6 shadow-2xl backface-hidden rotate-y-180 border-2 border-slate-100 flex flex-col relative overflow-hidden z-10">
                    {showID ? (
                        <div className="flex flex-col items-center justify-center space-y-4 animate-fade-in h-full bg-white relative z-20">
                            <h4 className="font-bold text-slate-900 border-b-2 border-indigo-500 pb-1 text-lg uppercase tracking-wider">Digital ID</h4>
                            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner">
                                <QrCodeIcon className="h-40 w-40 text-slate-800" />
                            </div>
                            <p className="font-mono text-sm font-bold text-slate-600">{policy.policyNumber}</p>
                            <button
                                onClick={(e) => { e.stopPropagation(); setShowID(false); }}
                                className="px-6 py-2 bg-slate-900 text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-black transition-colors"
                            >
                                Close ID
                            </button>
                        </div>
                    ) : (
                        <div className="flex flex-col h-full bg-white relative z-20">
                            <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-2">
                                <h4 className="font-bold text-slate-900 uppercase text-xs tracking-widest">Policy Details</h4>
                                <span className="text-[10px] text-slate-400 font-bold uppercase">Tap to flip</span>
                            </div>

                            <div className="space-y-6 flex-1">
                                <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                                    <span className="text-slate-500 font-bold uppercase text-[10px] tracking-wider">Coverage Limit</span>
                                    <span className="font-bold text-slate-900 text-base">ETB {policy.premiumBreakdown?.totalPayable ? (policy.premiumBreakdown.totalPayable * 100).toLocaleString() : "N/A"}</span>
                                </div>
                                <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                                    <span className="text-slate-500 font-bold uppercase text-[10px] tracking-wider">Premium</span>
                                    <span className="font-bold text-slate-900 text-base">ETB {policy.premiumBreakdown?.totalPayable?.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                                    <span className="text-slate-500 font-bold uppercase text-[10px] tracking-wider">Deductible</span>
                                    <span className="font-bold text-slate-900 text-base">ETB 1,000</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mt-6 pt-6 border-t border-slate-100">
                                {policy.status === 'pending_payment' && (
                                    <Link
                                        to="/dashboard/payments"
                                        onClick={(e) => e.stopPropagation()}
                                        className="flex items-center gap-2 justify-center p-3 rounded-xl bg-orange-500 text-white hover:bg-orange-600 transition-all shadow-md active:scale-95 border-b-4 border-orange-700 font-bold text-xs uppercase"
                                    >
                                        <CurrencyDollarIcon className="h-5 w-5" />
                                        Pay Now
                                    </Link>
                                )}
                                <a
                                    href={`/api/policies/${policy._id}/pdf`}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={(e) => { e.stopPropagation(); toast.info("Preparing PDF..."); }}
                                    className="flex items-center gap-2 justify-center p-3 rounded-xl bg-blue-600 text-white hover:bg-blue-700 transition-all shadow-md active:scale-95 border-b-4 border-blue-800 font-bold text-xs uppercase"
                                >
                                    <DocumentArrowDownIcon className="h-5 w-5" />
                                    PDF Dwn
                                </a>
                                <Link
                                    to={`/dashboard/policies/new?renew=${policy._id}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="flex items-center gap-2 justify-center p-3 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-all shadow-md active:scale-95 border-b-4 border-emerald-800 font-bold text-xs uppercase"
                                >
                                    <ArrowPathIcon className="h-5 w-5" />
                                    Renew
                                </Link>
                                <button
                                    onClick={(e) => { e.stopPropagation(); setShowID(true); }}
                                    className="flex items-center gap-2 justify-center p-3 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition-all shadow-md active:scale-95 border-b-4 border-indigo-800 font-bold text-xs uppercase"
                                >
                                    <QrCodeIcon className="h-5 w-5" />
                                    View ID
                                </button>
                                <Link
                                    to={`/dashboard/policies/${policy._id}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="col-span-2 flex items-center gap-2 justify-center p-3 rounded-xl bg-slate-800 text-white hover:bg-slate-900 transition-all font-black text-[10px] uppercase tracking-widest border-b-4 border-black"
                                >
                                    <ShieldCheckIcon className="h-4 w-4" />
                                    Manage Detailed Policy
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default PolicyCard;
