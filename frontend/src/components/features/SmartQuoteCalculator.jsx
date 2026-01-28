import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Button from "../common/Button";
import { formatBirrCompact, formatCompactNumber } from "../../utils/formatters";

const SmartQuoteCalculator = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [coverage, setCoverage] = useState(500000);
    const [deductible, setDeductible] = useState(5000);
    const [driverAge, setDriverAge] = useState(25);
    const [vehicleValue, setVehicleValue] = useState(1200000);

    // Simple math for demo calculation
    const calculatePremium = () => {
        let baseRate = 2000;
        baseRate += (Number(coverage) / 1000) * 1.5;
        baseRate -= (Number(deductible) / 1000) * 50;
        baseRate += (Number(vehicleValue) / 1000) * 3;
        if (Number(driverAge) < 25) baseRate *= 1.4;
        return Math.round(baseRate);
    };

    const monthly = Math.round(calculatePremium() / 12);

    return (
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100 max-w-4xl mx-auto my-12 font-sans">
            <div className="bg-primary-900 p-8 text-white">
                <h2 className="text-3xl font-bold font-heading uppercase tracking-tighter">Smart Auto Quote</h2>
                <p className="text-secondary-300">Estimate your coverage in ETB seconds.</p>
            </div>

            <div className="grid md:grid-cols-3">
                {/* Inputs */}
                <div className="md:col-span-2 p-8 space-y-8">
                    <div>
                        <label className="block text-sm font-black text-slate-700 uppercase mb-4 tracking-wider">Coverage Amount: {formatBirrCompact(coverage)}</label>
                        <input
                            type="range" min="100000" max="5000000" step="50000"
                            value={coverage} onChange={(e) => setCoverage(e.target.value === '' ? '' : parseInt(e.target.value))}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                        />
                        <div className="flex justify-between text-[10px] font-bold text-gray-400 mt-2 uppercase tracking-widest">
                            <span>{formatCompactNumber(100000)} Birr</span>
                            <span>{formatCompactNumber(5000000)} Birr</span>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-black text-slate-700 uppercase mb-4 tracking-wider">Deductible: {formatBirrCompact(deductible)}</label>
                        <div className="flex flex-wrap gap-2">
                            {[2500, 5000, 10000, 20000].map(val => (
                                <button
                                    key={val}
                                    onClick={() => setDeductible(val)}
                                    className={`flex-1 min-w-[80px] py-3 rounded-xl text-sm font-black transition-all border-2 ${deductible === val ? 'bg-primary-900 border-primary-900 text-white shadow-xl translate-y-[-2px]' : 'bg-white border-slate-100 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                                        }`}
                                >
                                    {val.toLocaleString()}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6 pt-4 border-t border-slate-50">
                        <div>
                            <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Driver Age</label>
                            <input
                                type="number"
                                placeholder="e.g. 30"
                                value={driverAge} onChange={(e) => setDriverAge(e.target.value === '' ? '' : parseInt(e.target.value))}
                                className="w-full p-4 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-primary-500 text-gray-900 font-bold outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-black text-slate-500 uppercase mb-2 tracking-widest">Vehicle Value (Birr)</label>
                            <input
                                type="number"
                                placeholder="e.g. 1500000"
                                value={vehicleValue} onChange={(e) => setVehicleValue(e.target.value === '' ? '' : parseInt(e.target.value))}
                                className="w-full p-4 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-primary-500 text-gray-900 font-bold outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Result */}
                <div className="bg-slate-50 p-8 flex flex-col justify-center items-center text-center border-l border-slate-100">
                    <motion.div
                        key={monthly}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="mb-2"
                    >
                        <span className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-black">Estimated Monthly</span>
                        <div className="text-4xl font-black text-primary-900 my-4 leading-none">
                            {formatCompactNumber(monthly)}
                            <span className="text-xs ml-1 text-slate-500 font-bold uppercase">Birr</span>
                        </div>
                        <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">Premium Payment</span>
                    </motion.div>

                    <div className="w-full h-px bg-slate-200 my-8 shadow-inner"></div>

                    <div className="space-y-6 w-full">
                        <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-500 font-bold uppercase tracking-widest">Annual Premium</span>
                            <span className="font-black text-slate-900 bg-secondary-100 px-2 py-1 rounded">{formatBirrCompact(calculatePremium())}</span>
                        </div>
                        <Button
                            onClick={() => navigate('/dashboard/policies/new')}
                            className="w-full py-4 px-4 rounded-xl font-bold text-sm uppercase tracking-wider shadow-xl shadow-primary-900/30"
                        >
                            Start Application
                        </Button>
                        <p className="text-[9px] text-slate-400 text-justify leading-relaxed">
                            *This estimate is provided for information purposes only based on the data entered. Actual rates may vary following a full risk assessment by our underwriting team.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SmartQuoteCalculator;
