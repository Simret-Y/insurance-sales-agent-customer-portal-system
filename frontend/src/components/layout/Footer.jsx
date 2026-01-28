import React, { useState } from "react";
import { Link } from "react-router-dom";
import Button from "../common/Button";
import api from "../../services/api";
import { toast } from "react-toastify";
import {
    PhoneIcon,
    EnvelopeIcon,
    MapPinIcon
} from "@heroicons/react/24/outline";

const Footer = () => {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubscribe = async (e) => {
        e.preventDefault();
        if (!email) return;

        try {
            setLoading(true);
            const res = await api.post('/newsletter/subscribe', {
                email,
                source: 'footer'
            });
            toast.success(res.data.message);
            setEmail("");
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to subscribe. Please try again.");
        } finally {
            setLoading(false);
        }
    };
    return (
        <footer className="bg-gray-900 text-gray-300 border-t border-gray-800 font-sans">
            {/* Newsletter Section */}
            <div className="border-b border-gray-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col md:flex-row justify-between items-center bg-gray-900">
                    <div className="mb-6 md:mb-0">
                        <h3 className="text-2xl font-bold text-white mb-2">Subscribe to our newsletter</h3>
                        <p className="text-gray-400">The latest news, articles, and resources, sent to your inbox weekly.</p>
                    </div>
                    <form onSubmit={handleSubscribe} className="flex w-full md:w-auto">
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="bg-gray-800 border-none rounded-l-lg px-4 py-3 text-white focus:ring-2 focus:ring-primary-500 w-full md:w-64 outline-none"
                        />
                        <Button type="submit" disabled={loading} className="rounded-l-none rounded-r-lg">
                            {loading ? "..." : "Subscribe"}
                        </Button>
                    </form>
                </div>
            </div>

            {/* Links Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
                <div className="col-span-2 lg:col-span-1">
                    <Link to="/" className="flex items-center mb-6">
                        <span className="text-2xl font-bold font-heading text-white">Tsehay</span>
                        <span className="text-xs uppercase tracking-widest text-gray-500 ml-2 mt-2">Insurance</span>
                    </Link>
                    <p className="text-sm text-gray-400 mb-6 leading-relaxed">
                        Ethio-China Street, Tsehay Building<br />
                        Addis Ababa, Ethiopia.<br />
                        Building Trust, Securing Futures.
                    </p>
                    <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                            <PhoneIcon className="h-4 w-4" /> 9844 (Toll Free)
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                            <EnvelopeIcon className="h-4 w-4" /> info@tsehayinsurance.com
                        </div>
                    </div>
                </div>

                <div>
                    <h4 className="text-white font-bold mb-6 uppercase text-xs tracking-wider">Products</h4>
                    <ul className="space-y-4 text-sm">
                        <li><Link to="/insurance/auto" className="hover:text-primary-400 transition-colors">Auto Insurance</Link></li>
                        <li><Link to="/insurance/home" className="hover:text-primary-400 transition-colors">Home Insurance</Link></li>
                        <li><Link to="/insurance/health" className="hover:text-primary-400 transition-colors">Health Plans</Link></li>
                        <li><Link to="/business/liability" className="hover:text-primary-400 transition-colors">Business Liability</Link></li>
                        <li><Link to="/insurance/life" className="hover:text-primary-400 transition-colors">Term Life</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 className="text-white font-bold mb-6 uppercase text-xs tracking-wider">Company</h4>
                    <ul className="space-y-4 text-sm">
                        <li><Link to="/about" className="hover:text-primary-400 transition-colors">About Us</Link></li>
                        <li><Link to="/management" className="hover:text-primary-400 transition-colors">Board & Management</Link></li>
                        <li><Link to="/company/careers" className="hover:text-primary-400 transition-colors">Careers</Link></li>
                        <li><Link to="/contact" className="hover:text-primary-400 transition-colors">Contact</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 className="text-white font-bold mb-6 uppercase text-xs tracking-wider">Support</h4>
                    <ul className="space-y-4 text-sm">
                        <li><Link to="/claims-info" className="hover:text-primary-400 transition-colors">File a Claim</Link></li>
                        <li><Link to="/dashboard/payments" className="hover:text-primary-400 transition-colors">Pay Bill</Link></li>
                        <li><Link to="/dashboard/documents" className="hover:text-primary-400 transition-colors">ID Cards</Link></li>
                        <li><Link to="/faqs" className="hover:text-primary-400 transition-colors">FAQs</Link></li>
                        <li><Link to="/glossary" className="hover:text-primary-400 transition-colors">Glossary</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 className="text-white font-bold mb-6 uppercase text-xs tracking-wider">Legal</h4>
                    <ul className="space-y-4 text-sm">
                        <li><Link to="/privacy" className="hover:text-primary-400 transition-colors">Privacy Policy</Link></li>
                        <li><Link to="/terms" className="hover:text-primary-400 transition-colors">Terms of Service</Link></li>
                        <li><Link to="/fraud" className="hover:text-primary-400 transition-colors">Fraud Prevention</Link></li>
                        <li><Link to="/licenses" className="hover:text-primary-400 transition-colors">Licenses</Link></li>
                    </ul>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="bg-gray-950 py-8 border-t border-gray-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
                    <p className="text-xs text-gray-500">© 2026 Tsehay Insurance S.C. All rights reserved.</p>
                    <div className="flex space-x-4 mt-4 md:mt-0">
                        <a href="https://web.facebook.com/tiscsince2012" target="_blank" rel="noopener noreferrer" className="h-10 px-4 bg-gray-800 rounded-lg hover:bg-[#1877F2] hover:text-white transition-all duration-300 cursor-pointer flex items-center justify-center text-xs font-bold gap-2">
                            Facebook
                        </a>
                        <a href="https://www.linkedin.com/company/tsehay-insurance-s-c" target="_blank" rel="noopener noreferrer" className="h-10 px-4 bg-gray-800 rounded-lg hover:bg-[#0A66C2] hover:text-white transition-all duration-300 cursor-pointer flex items-center justify-center text-xs font-bold gap-2">
                            LinkedIn
                        </a>
                        <a href="https://t.me/TsehayInsurancesc" target="_blank" rel="noopener noreferrer" className="h-10 px-4 bg-gray-800 rounded-lg hover:bg-[#24A1DE] hover:text-white transition-all duration-300 cursor-pointer flex items-center justify-center text-xs font-bold gap-2">
                            Telegram
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
