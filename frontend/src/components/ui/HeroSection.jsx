import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShieldCheckIcon, SparklesIcon, CursorArrowRaysIcon } from '@heroicons/react/24/outline';

const HeroSection = () => {
    return (
        <section className="relative w-full min-h-[90vh] flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 to-white">
            {/* Background Blobs */}
            <div className="absolute top-0 -left-10 w-96 h-96 bg-primary-200/50 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
            <div className="absolute top-0 -right-10 w-96 h-96 bg-secondary-200/50 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
            <div className="absolute -bottom-32 left-20 w-96 h-96 bg-purple-200/50 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>

            <div className="container mx-auto px-4 z-10 grid lg:grid-cols-2 gap-12 items-center">
                {/* Text Content */}
                <div className="space-y-8 text-center lg:text-left">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-gray-100 shadow-sm mb-6">
                            <SparklesIcon className="w-4 h-4 text-secondary-500" />
                            <span className="text-xs font-bold text-gray-600 uppercase tracking-widest">Insurance Reimagined</span>
                        </div>
                        <h1 className="text-5xl lg:text-7xl font-extrabold text-slate-900 leading-tight">
                            Protect What <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-500">
                                Matters Most
                            </span>
                        </h1>
                        <p className="mt-6 text-xl text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                            Experience the future of insurance with Tsehay. Instant quotes,
                            paperless claims, and coverage that adapts to your life.
                        </p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start"
                    >
                        <Link to="/products" className="btn-primary flex items-center justify-center gap-2 group">
                            Get Start Now
                            <CursorArrowRaysIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Link>
                        <Link to="/claims-info" className="px-6 py-3 bg-white text-slate-700 font-bold rounded-xl border border-gray-200 hover:bg-gray-50 transition-all shadow-sm hover:shadow-md flex items-center justify-center">
                            File a Claim
                        </Link>
                    </motion.div>

                    <div className="pt-8 flex items-center justify-center lg:justify-start gap-8 text-slate-400">
                        <div className="flex items-center gap-2">
                            <ShieldCheckIcon className="w-5 h-5 text-green-500" />
                            <span className="text-sm font-medium">Verified Integration</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <ShieldCheckIcon className="w-5 h-5 text-green-500" />
                            <span className="text-sm font-medium">Bank Grade Security</span>
                        </div>
                    </div>
                </div>

                {/* Visual Content */}
                <motion.div
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                    className="relative hidden lg:block"
                >
                    <div className="relative z-10 bg-white p-6 rounded-3xl shadow-2xl border border-gray-100 transform rotate-2 hover:rotate-0 transition-transform duration-500">
                        <img
                            src="https://images.unsplash.com/photo-1556761175-5973dc0f32e7?ixlib=rb-4.0.3&auto=format&fit=crop&w=1632&q=80"
                            alt="Happy Family"
                            className="rounded-2xl w-full h-[400px] object-cover"
                        />
                        <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-xl shadow-xl border border-gray-100 flex items-center gap-4">
                            <div className="bg-green-100 p-3 rounded-full">
                                <ShieldCheckIcon className="w-6 h-6 text-green-600" />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 uppercase font-bold">Policy Status</p>
                                <p className="text-lg font-bold text-slate-900">Active & Secure</p>
                            </div>
                        </div>
                    </div>
                    {/* Decorative Elements */}
                    <div className="absolute -top-12 -right-12 w-24 h-24 bg-secondary-400 rounded-full opacity-20 blur-xl"></div>
                </motion.div>
            </div>
        </section>
    );
};

export default HeroSection;
