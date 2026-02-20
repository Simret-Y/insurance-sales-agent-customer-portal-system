import React, { useState } from "react";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Card from "../../components/common/Card";
import { MapPinIcon, PhoneIcon, EnvelopeIcon, GlobeAltIcon, QrCodeIcon } from "@heroicons/react/24/outline";
import branches from "../../data/branches";

import qrcode from "../../assets/qrcode.jpg";

const ContactPage = () => {
    const [showBranches, setShowBranches] = useState(false);

    return (
        <div className="bg-gray-50 dark:bg-secondary-950 min-h-screen pb-12 px-4 sm:px-6 lg:px-8 transition-colors duration-500 pt-32">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-black text-gray-900 mb-4 font-heading leading-tight">Get in Touch</h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">We're here to help. Reach out to us via our head office or visit any of our 43 branches nationwide.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-12">
                    {/* Contact Info */}
                    <div className="space-y-8">
                        <Card className="p-8 border-t-8 border-primary-600 shadow-xl">
                            <h3 className="text-2xl font-bold mb-8 text-gray-900 font-heading">Head Office</h3>
                            <div className="space-y-8">
                                <div className="flex items-start group">
                                    <div className="bg-primary-50 p-3 rounded-xl group-hover:bg-primary-600 group-hover:text-white transition-colors mr-4">
                                        <MapPinIcon className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900">Address</p>
                                        <p className="text-gray-600 leading-relaxed">Ethio-China Street, Tsehay Building<br />Addis Ababa, Ethiopia</p>
                                    </div>
                                </div>
                                <div className="flex items-start group">
                                    <div className="bg-secondary-50 p-3 rounded-xl group-hover:bg-secondary-500 group-hover:text-white transition-colors mr-4">
                                        <PhoneIcon className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900">Phone & Toll Free</p>
                                        <p className="text-gray-600 font-medium">+251 114 705 381</p>
                                        <p className="text-primary-700 font-black text-lg">9844 (Toll Free)</p>
                                    </div>
                                </div>
                                <div className="flex items-start group">
                                    <div className="bg-primary-50 p-3 rounded-xl group-hover:bg-primary-600 group-hover:text-white transition-colors mr-4">
                                        <EnvelopeIcon className="h-6 w-6" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900">Email</p>
                                        <p className="text-gray-600">info@tsehayinsurance.com</p>
                                        <p className="font-bold text-gray-900 dark:text-white">Email</p>
                                        <p className="text-gray-600 dark:text-gray-300">info@tsehayinsurance.com</p>
                                        <p className="text-gray-600 dark:text-gray-400 italic text-sm">Open: Mon - Sat (8:00 AM - 5:00 PM)</p>
                                    </div>
                                </div>
                            </div>

                            {/* Digital Contact QR */}
                            <div className="mt-12 p-6 bg-gray-900 rounded-3xl text-white flex items-center gap-6">
                                <div className="bg-white p-2 rounded-xl">
                                    <img src={qrcode} alt="Digital Contact" className="h-16 w-16" />
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-bold text-secondary-400">Scan to Connect</h4>
                                    <p className="text-xs text-gray-400">Save our digital business card instantly to your device.</p>
                                </div>
                            </div>
                        </Card>

                        <div className="bg-primary-900 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-10">
                                <GlobeAltIcon className="h-40 w-40" />
                            </div>
                            <h3 className="text-xl font-bold mb-4 font-heading">Nationwide Network</h3>
                            <p className="text-gray-300 text-sm mb-6 leading-relaxed">
                                With 43 specialized branches across Ethiopia, we are always close to you.
                                Find the nearest service center for claims or inquiries.
                            </p>
                            <Button
                                variant="outline"
                                className="border-white text-white hover:bg-white hover:text-primary-900 transition-all font-bold"
                                onClick={() => setShowBranches(!showBranches)}
                            >
                                {showBranches ? "Hide Branch List" : "Explore All Branches"}
                            </Button>
                        </div>
                    </div>

                    {/* Contact Form or Branch List */}
                    <div className="relative">
                        {showBranches ? (
                            <Card className="p-8 h-full max-h-[800px] overflow-y-auto shadow-2xl border-2 border-primary-100">
                                <h3 className="text-2xl font-bold mb-6 font-heading text-gray-900">Our Branch Network</h3>
                                <div className="space-y-4">
                                    {branches.map((branch, idx) => (
                                        <a
                                            key={idx}
                                            href={branch.mapUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="block p-4 bg-gray-50 rounded-xl hover:bg-white hover:shadow-md border border-transparent hover:border-primary-100 transition-all group"
                                        >
                                            <div className="flex justify-between items-center mb-1">
                                                <h4 className="font-black text-primary-900 group-hover:text-secondary-600 transition-colors uppercase tracking-tight">{branch.name} Branch</h4>
                                                <div className="text-[10px] bg-primary-100 text-primary-600 px-2 py-0.5 rounded-full font-bold uppercase">View on Map</div>
                                            </div>
                                            <p className="text-xs text-gray-500 flex items-center mb-2">
                                                <MapPinIcon className="h-3 w-3 mr-1" /> {branch.location}
                                            </p>
                                            <p className="text-sm font-bold text-gray-700">Tel: {branch.phone}</p>
                                        </a>
                                    ))}
                                </div>
                            </Card>
                        ) : (
                            <Card className="p-8 shadow-2xl flex flex-col items-center justify-center text-center space-y-6">
                                <div className="bg-primary-50 p-6 rounded-full">
                                    <EnvelopeIcon className="h-12 w-12 text-primary-600" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold text-gray-900 font-heading">Send us a Message</h3>
                                    <p className="text-gray-600 mt-2">Click the button below to send us an email directly at info@tsehayinsurance.com</p>
                                </div>
                                <a
                                    href="mailto:info@tsehayinsurance.com"
                                    className="w-full"
                                >
                                    <Button className="w-full py-5 text-lg font-black uppercase tracking-widest shadow-xl shadow-primary-500/20">
                                        Send Message
                                    </Button>
                                </a>
                                <p className="text-xs text-gray-400">Your default email client will open with our address pre-filled.</p>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContactPage;
