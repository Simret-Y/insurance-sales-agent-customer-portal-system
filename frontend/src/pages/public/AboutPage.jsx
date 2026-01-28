import React from "react";
import { motion } from "framer-motion";
import { SunIcon, RocketLaunchIcon, EyeIcon, ClockIcon } from "@heroicons/react/24/outline";

const AboutPage = () => {
    return (
        <div className="min-h-screen bg-white font-sans">
            {/* Hero Section */}
            <section className="bg-primary-900 text-white py-24 relative overflow-hidden text-center">
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2069&auto=format&fit=crop')] bg-cover opacity-10"></div>
                <div className="max-w-4xl mx-auto px-4 relative z-10">
                    <motion.h1
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-5xl md:text-6xl font-black font-heading mb-6"
                    >
                        The Sun Shines For All!
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="text-xl text-gray-300 italic"
                    >
                        Building Trust, Securing Futures since 2012.
                    </motion.p>
                </div>
            </section>

            {/* Mission & Vision */}
            <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid md:grid-cols-2 gap-12">
                    <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="bg-gray-50 p-10 rounded-3xl border border-gray-100 shadow-sm"
                    >
                        <div className="h-14 w-14 bg-secondary-100 text-secondary-600 rounded-2xl flex items-center justify-center mb-6">
                            <RocketLaunchIcon className="h-8 w-8" />
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-4 font-heading">Our Mission</h2>
                        <p className="text-gray-600 leading-relaxed text-lg text-justify">
                            We are committed to provide quality and innovative insurance products and engage in diversified investment through maintaining ethical standards in all aspects of our business operation so as to ensure benefit to the policyholders, shareholders, employees and the society at large.
                        </p>
                    </motion.div>

                    <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="bg-primary-50 p-10 rounded-3xl border border-primary-100 shadow-sm"
                    >
                        <div className="h-14 w-14 bg-primary-100 text-primary-600 rounded-2xl flex items-center justify-center mb-6">
                            <EyeIcon className="h-8 w-8" />
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-4 font-heading">Our Vision</h2>
                        <p className="text-gray-600 leading-relaxed text-lg text-justify">
                            To be one of the top five insurance companies in Ethiopia in 2032.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Company History */}
            <section className="py-20 bg-gray-950 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row gap-12 items-center">
                        <div className="md:w-1/2 space-y-6">
                            <div className="inline-block bg-secondary-600 text-white px-4 py-1.5 rounded-full text-sm font-bold tracking-widest uppercase">
                                Our Legacy
                            </div>
                            <h2 className="text-4xl font-bold font-heading">Our Journey Since 2012</h2>
                            <p className="text-gray-400 text-lg leading-relaxed text-justify">
                                Tsehay Insurance S.C. was professionaly founded on March 28, 2012, by a visionaries group of 54 Ethiopian shareholders. We began our operations in a modest office at the Showa Shopping Center with just 10 dedicated employees and an initial capital of Birr 15 million.
                            </p>
                            <p className="text-gray-400 text-lg leading-relaxed text-justify">
                                Over the past decade, we have grown exponentially. Today, we are proud to serve over 50,000 customers across 43 branches nationwide, backed by a paid-up capital of Birr 500 million and a workforce of 369 professionals. Our new headquarters project near Bole Bridge stands as a testament to our enduring commitment to the Ethiopian market.
                            </p>
                        </div>
                        <div className="md:w-1/2 grid grid-cols-2 gap-4">
                            <div className="space-y-4">
                                <div className="bg-gray-900 p-8 rounded-2xl border border-gray-800 text-center">
                                    <div className="text-secondary-500 font-black text-4xl mb-2">14+</div>
                                    <div className="text-gray-500 text-sm uppercase font-bold tracking-wider">Years of Service</div>
                                </div>
                                <div className="bg-gray-900 p-8 rounded-2xl border border-gray-800 text-center">
                                    <div className="text-primary-400 font-black text-4xl mb-2">43</div>
                                    <div className="text-gray-500 text-sm uppercase font-bold tracking-wider">Branches</div>
                                </div>
                            </div>
                            <div className="space-y-4 pt-8">
                                <div className="bg-gray-900 p-8 rounded-2xl border border-gray-800 text-center">
                                    <div className="text-primary-400 font-black text-4xl mb-2">369</div>
                                    <div className="text-gray-500 text-sm uppercase font-bold tracking-wider">Team Members</div>
                                </div>
                                <div className="bg-gray-900 p-8 rounded-2xl border border-gray-800 text-center">
                                    <div className="text-secondary-500 font-black text-4xl mb-2">50k+</div>
                                    <div className="text-gray-500 text-sm uppercase font-bold tracking-wider">Happy Clients</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Core Values */}
            <section className="py-24 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-4xl font-bold text-gray-900 mb-16 font-heading text-center">Our Core Values</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {[
                            "Prompt & Reliable Service",
                            "Utmost Respect",
                            "Teamwork",
                            "Integrity & Fairness",
                            "Promise-keeping",
                            "Confidentiality",
                            "Creativity & Dynamism",
                            "Social Responsibility"
                        ].map((value, idx) => (
                            <motion.div
                                key={idx}
                                whileHover={{ y: -5 }}
                                className="p-6 rounded-2xl bg-gray-50 border border-gray-100 hover:bg-white hover:shadow-xl transition-all"
                            >
                                <SunIcon className="h-8 w-8 text-secondary-500 mx-auto mb-4" />
                                <h4 className="font-bold text-gray-900">{value}</h4>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default AboutPage;
