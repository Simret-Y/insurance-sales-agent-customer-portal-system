import React from "react";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import { Link } from "react-router-dom";
import {
    ShieldCheckIcon,
    HomeModernIcon,
    TruckIcon,
    LifebuoyIcon,
    PlusIcon
} from "@heroicons/react/24/outline";

const SalesPage = () => {
    const products = [
        {
            id: 'motor',
            name: "Motor Insurance",
            description: "Coverage for your private or commercial vehicle.",
            icon: TruckIcon,
            color: "text-blue-600",
            bg: "bg-blue-100"
        },
        {
            id: 'property',
            name: "Property Insurance",
            description: "Protect your home or business against fire and theft.",
            icon: HomeModernIcon,
            color: "text-green-600",
            bg: "bg-green-100"
        },
        {
            id: 'life',
            name: "Term Life",
            description: "Secure your family's future with our life plans.",
            icon: LifebuoyIcon,
            color: "text-purple-600",
            bg: "bg-purple-100"
        }
    ];

    return (
        <div className="space-y-8 max-w-7xl mx-auto">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 font-heading">Purchase Policy</h1>
                    <p className="text-gray-500 mt-1">Choose a protection plan that fits your needs.</p>
                </div>
                <Link to="/dashboard/new-policy">
                    <Button size="lg">
                        <PlusIcon className="h-5 w-5 mr-2" />
                        Buy New Policy
                    </Button>
                </Link>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
                {products.map((product) => (
                    <Card key={product.id} className="p-0 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                        <div className={`p-6 ${product.bg} bg-opacity-30 flex items-center justify-center h-48`}>
                            <product.icon className={`h-24 w-24 ${product.color} opacity-80`} />
                        </div>
                        <div className="p-6">
                            <h3 className="text-xl font-bold text-gray-900 mb-2">{product.name}</h3>
                            <p className="text-gray-500 mb-6 min-h-[48px]">{product.description}</p>
                            <Link to={`/dashboard/new-policy?type=${product.id}`}>
                                <Button variant="outline" className="w-full justify-between group">
                                    Get Quote
                                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                                </Button>
                            </Link>
                        </div>
                    </Card>
                ))}
            </div>

            <div className="bg-primary-900 rounded-2xl p-8 md:p-12 text-white relative overflow-hidden">
                <div className="relative z-10 max-w-2xl">
                    <h2 className="text-3xl font-bold mb-4">Why choose Tsehay?</h2>
                    <ul className="space-y-3 mb-8">
                        <li className="flex items-center gap-3">
                            <ShieldCheckIcon className="h-6 w-6 text-yellow-400" />
                            <span>Fast and digital claims processing</span>
                        </li>
                        <li className="flex items-center gap-3">
                            <ShieldCheckIcon className="h-6 w-6 text-yellow-400" />
                            <span>24/7 Customer Support</span>
                        </li>
                        <li className="flex items-center gap-3">
                            <ShieldCheckIcon className="h-6 w-6 text-yellow-400" />
                            <span>Competitive rates with loyalty discounts</span>
                        </li>
                    </ul>
                </div>
                {/* Decorative circle */}
                <div className="absolute -right-20 -bottom-40 w-96 h-96 bg-primary-800 rounded-full opacity-50 blur-3xl"></div>
            </div>
        </div>
    );
};

export default SalesPage;
