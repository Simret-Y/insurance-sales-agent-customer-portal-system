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
        <div className="bg-white dark:bg-secondary-900 rounded-[2.5rem] shadow-premium overflow-hidden border border-secondary-100 dark:border-secondary-800 max-w-4xl mx-auto my-12 font-sans transition-colors duration-500">
            <div className="bg-primary-600 p-10 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-accent-500/10 rounded-full blur-2xl -mr-16 -mt-16"></div>
                <h2 className="text-3xl font-black font-display uppercase tracking-tight relative z-10">Smart Auto Quote</h2>
                <p className="text-primary-50 font-medium relative z-10 opacity-90">Estimate your coverage in seconds.</p>
            </div>

            <div className="grid md:grid-cols-3">
                {/* Inputs */}
                <div className="md:col-span-2 p-10 space-y-10">
                    <div>
                        <label className="block text-[11px] font-black text-secondary-500 dark:text-secondary-400 uppercase mb-5 tracking-[2px]">Coverage Amount: <span className="text-primary-600 dark:text-primary-400">{formatBirrCompact(coverage)}</span></label>
                        <input
                            type="range" min="100000" max="5000000" step="50000"
                            value={coverage} onChange={(e) => setCoverage(e.target.value === '' ? '' : parseInt(e.target.value))}
                            className="w-full h-2 bg-secondary-100 dark:bg-secondary-800 rounded-lg appearance-none cursor-pointer accent-primary-600"
                        />
                        <div className="flex justify-between text-[10px] font-bold text-secondary-400 mt-3 uppercase tracking-widest">
                            <span>{formatCompactNumber(100000)} Birr</span>
                            <span>{formatCompactNumber(5000000)} Birr</span>
                        </div>
                    </div>

                    <div>
                        <label className="block text-[11px] font-black text-secondary-500 dark:text-secondary-400 uppercase mb-5 tracking-[2px]">Deductible: <span className="text-primary-600 dark:text-primary-400">{formatBirrCompact(deductible)}</span></label>
                        <div className="flex flex-wrap gap-3">
                            {[2500, 5000, 10000, 20000].map(val => (
                                <button
                                    key={val}
                                    onClick={() => setDeductible(val)}
                                    className={`flex-1 min-w-[90px] py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all border-2 ${deductible === val ? 'bg-primary-600 border-primary-600 text-white shadow-xl translate-y-[-2px]' : 'bg-white dark:bg-secondary-800 border-secondary-100 dark:border-secondary-700 text-secondary-600 dark:text-secondary-400 hover:border-primary-300 dark:hover:border-primary-700'
                                        }`}
                                >
                                    {val.toLocaleString()}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-8 pt-8 border-t border-secondary-100 dark:border-secondary-800">
                        <div>
                            <label className="block text-[10px] font-black text-secondary-400 uppercase mb-3 tracking-[2px]">Driver Age</label>
                            <input
                                type="number"
                                placeholder="30"
                                value={driverAge} onChange={(e) => setDriverAge(e.target.value === '' ? '' : parseInt(e.target.value))}
                                className="w-full p-5 bg-secondary-50 dark:bg-secondary-800 border-none rounded-2xl focus:ring-2 focus:ring-primary-600 text-secondary-900 dark:text-white font-bold outline-none transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-secondary-400 uppercase mb-3 tracking-[2px]">Vehicle Value (Birr)</label>
                            <input
                                type="number"
                                placeholder="1.5M"
                                value={vehicleValue} onChange={(e) => setVehicleValue(e.target.value === '' ? '' : parseInt(e.target.value))}
                                className="w-full p-5 bg-secondary-50 dark:bg-secondary-800 border-none rounded-2xl focus:ring-2 focus:ring-primary-600 text-secondary-900 dark:text-white font-bold outline-none transition-all"
                            />
                        </div>
                    </div>
                </div>

                {/* Result */}
                <div className="bg-secondary-50 dark:bg-secondary-900/50 p-10 flex flex-col justify-center items-center text-center border-l border-secondary-100 dark:border-secondary-800">
                    <motion.div
                        key={monthly}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="mb-4"
                    >
                        <span className="text-[10px] text-secondary-400 uppercase tracking-[3px] font-black">Estimated Monthly</span>
                        <div className="text-5xl font-black text-primary-600 dark:text-primary-400 my-5 leading-none font-display tracking-tighter">
                            {formatCompactNumber(monthly)}
                            <span className="text-xs ml-2 text-secondary-400 font-bold uppercase tracking-widest">Birr</span>
                        </div>
                        <span className="text-secondary-400 text-[10px] font-black uppercase tracking-[2px]">Premium Investment</span>
                    </motion.div>

                    <div className="w-full h-px bg-secondary-200 dark:bg-secondary-800 my-10 shadow-inner"></div>

                    <div className="space-y-8 w-full">
                        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                            <span className="text-secondary-400">Annual Premium</span>
                            <span className="text-secondary-900 dark:text-white bg-white dark:bg-secondary-800 px-3 py-1.5 rounded-lg shadow-sm">{formatBirrCompact(calculatePremium())}</span>
                        </div>
                        <Button
                            onClick={() => navigate('/dashboard/policies/new')}
                            className="w-full py-5 rounded-2xl font-black text-[11px] uppercase tracking-[2px] shadow-2xl shadow-primary-600/20"
                        >
                            Start Application
                        </Button>
                        <p className="text-[9px] text-secondary-400 text-justify leading-relaxed font-medium">
                            *This estimate is provided for information purposes only based on the data entered. Actual rates may vary following a full risk assessment by our underwriting team.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SmartQuoteCalculator;
