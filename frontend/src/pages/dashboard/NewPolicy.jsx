import React, { useState, useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { useNavigate } from "react-router-dom";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import Stepper from "../../components/ui/Stepper";
import { toast } from "react-toastify";
import moment from "moment";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowPathIcon, SparklesIcon, TruckIcon, HomeModernIcon, HeartIcon } from "@heroicons/react/24/outline";

// Helper for debouncing
const useDebounce = (value, delay) => {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const handler = setTimeout(() => setDebouncedValue(value), delay);
        return () => clearTimeout(handler);
    }, [value, delay]);
    return debouncedValue;
};

const NewPolicyPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const isAgent = ["agent", "admin", "underwriter"].includes(user?.role);

    // Step management
    // If agent, start at step 0 (Client Selection), else step 1 (Product Selection)
    const [step, setStep] = useState(isAgent ? 0 : 1);
    const [quote, setQuote] = useState(null);
    const [isCalculating, setIsCalculating] = useState(false);
    const [isPurchasing, setIsPurchasing] = useState(false);

    // Agent Specific State
    const [clients, setClients] = useState([]);
    const [selectedClient, setSelectedClient] = useState(null);
    const [clientSearch, setClientSearch] = useState("");

    const { register, handleSubmit, control, setValue, getValues, formState: { errors, isValid } } = useForm({
        mode: 'onChange',
        defaultValues: {
            lineOfBusiness: "motor",
            sumInsured: 500000,
            inceptionDate: moment().format("YYYY-MM-DD"),
            expiryDate: moment().add(1, 'year').format("YYYY-MM-DD"),
            usage: "private",
            yearOfManufacture: 2022,
            propertyType: "residential",
            constructionType: "concrete"
        }
    });

    const formValues = useWatch({ control });
    const debouncedValues = useDebounce(formValues, 800);

    // Fetch Clients for Agents
    useEffect(() => {
        if (isAgent) {
            const fetchClients = async () => {
                try {
                    const res = await api.get(user.role === 'admin' ? '/users?role=customer' : '/agents/clients');
                    setClients(user.role === 'admin' ? res.data.users : res.data.clients);
                } catch (error) {
                    console.error("Failed to fetch clients", error);
                }
            };
            fetchClients();
        }
    }, [isAgent, user.role]);

    // Filter clients
    const filteredClients = clients.filter(c =>
        c.fullName?.toLowerCase().includes(clientSearch.toLowerCase()) ||
        c.email?.toLowerCase().includes(clientSearch.toLowerCase())
    );

    // Auto-Calculate Quote
    useEffect(() => {
        if (!debouncedValues.sumInsured || step < 2) return;

        const fetchQuote = async () => {
            setIsCalculating(true);
            try {
                const payload = {
                    lineOfBusiness: debouncedValues.lineOfBusiness,
                    sumInsured: parseFloat(debouncedValues.sumInsured),
                    inceptionDate: debouncedValues.inceptionDate,
                    expiryDate: debouncedValues.expiryDate,
                    riskDetails: { ...debouncedValues }
                };
                const res = await api.post("/policies/simulate", payload);
                setQuote(res.data.quote);
            } catch (error) {
                console.error("Quote Error", error);
            } finally {
                setIsCalculating(false);
            }
        };

        fetchQuote();
    }, [debouncedValues, step]);

    const handleNext = () => setStep((s) => Math.min(s + 1, 3));
    const handlePrev = () => setStep((s) => Math.max(s - 1, isAgent ? 0 : 1));

    const handlePurchase = async (data) => {
        if (!quote) return;
        setIsPurchasing(true);
        try {
            const payload = {
                lineOfBusiness: data.lineOfBusiness,
                productName: `${data.lineOfBusiness.toUpperCase()} - ${data.usage || 'Standard'}`,
                sumInsured: data.sumInsured,
                inceptionDate: data.inceptionDate,
                expiryDate: data.expiryDate,
                paymentFrequency: 'annual',
                premiumBreakdown: quote,
                riskDetails: { ...data },
                customerId: selectedClient?._id // Add selected client ID
            };
            const res = await api.post("/policies", payload);
            toast.success("Policy Created Successfully!");
            navigate(`/dashboard/policies/${res.data.policy._id}`);
        } catch (error) {
            toast.error(error.response?.data?.message || "Purchase Failed");
        } finally {
            setIsPurchasing(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto pb-20">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-extrabold text-gray-900 font-heading mb-4">
                    {isAgent ? "Issue New Policy" : "Get Covered Instantly"}
                </h1>
                <p className="text-gray-500 text-lg">
                    {isAgent ? `Creating policy for: ${selectedClient?.fullName || 'Select Client'}` : "Choose a plan, customize your coverage, and get protected in minutes."}
                </p>
            </div>

            <div className="flex justify-center mb-12">
                <Stepper currentStep={step + (isAgent ? 1 : 0)} totalSteps={3 + (isAgent ? 1 : 0)} />
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Main Form Area */}
                <div className="lg:col-span-2">
                    <Card className="p-8 relative overflow-hidden min-h-[500px]">
                        <AnimatePresence mode="wait">
                            {/* Step 0: Client Selection (Agents Only) */}
                            {step === 0 && isAgent && (
                                <motion.div
                                    key="step0"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="space-y-6"
                                >
                                    <h2 className="text-2xl font-bold mb-6">Select Client</h2>
                                    <Input
                                        placeholder="Search by name or email..."
                                        value={clientSearch}
                                        onChange={(e) => setClientSearch(e.target.value)}
                                        icon={ArrowPathIcon}
                                    />
                                    <div className="max-h-96 overflow-y-auto space-y-2 border rounded-lg p-2">
                                        {filteredClients.map(client => (
                                            <div
                                                key={client._id}
                                                onClick={() => setSelectedClient(client)}
                                                className={`p-4 rounded-lg cursor-pointer flex justify-between items-center ${selectedClient?._id === client._id ? 'bg-primary-50 border-primary-500 border' : 'hover:bg-gray-50 border border-transparent'}`}
                                            >
                                                <div>
                                                    <p className="font-bold text-gray-900">{client.fullName}</p>
                                                    <p className="text-sm text-gray-500">{client.email}</p>
                                                </div>
                                                {selectedClient?._id === client._id && <SparklesIcon className="h-5 w-5 text-primary-600" />}
                                            </div>
                                        ))}
                                        {filteredClients.length === 0 && (
                                            <p className="text-center text-gray-500 p-4">No clients found.</p>
                                        )}
                                    </div>
                                    <div className="flex justify-end pt-6">
                                        <Button onClick={handleNext} disabled={!selectedClient}>Continue</Button>
                                    </div>
                                </motion.div>
                            )}

                            {step === 1 && (
                                <motion.div
                                    key="step1"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="space-y-6"
                                >
                                    <h2 className="text-2xl font-bold mb-6">Select a Product</h2>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {[
                                            { id: 'motor', name: 'Motor Insurance', icon: TruckIcon, color: 'bg-blue-50 text-blue-600' },
                                            { id: 'property', name: 'Property Insurance', icon: HomeModernIcon, color: 'bg-green-50 text-green-600' },
                                            { id: 'life', name: 'Life Insurance', icon: HeartIcon, color: 'bg-pink-50 text-pink-600' },
                                        ].map((product) => (
                                            <div
                                                key={product.id}
                                                onClick={() => setValue('lineOfBusiness', product.id)}
                                                className={`cursor-pointer p-6 rounded-xl border-2 transition-all ${formValues.lineOfBusiness === product.id ? 'border-primary-500 bg-primary-50' : 'border-gray-100 hover:border-primary-200'}`}
                                            >
                                                <div className={`w-12 h-12 rounded-lg ${product.color} flex items-center justify-center mb-4`}>
                                                    <product.icon className="h-6 w-6" />
                                                </div>
                                                <h3 className="font-bold text-gray-900">{product.name}</h3>
                                                <p className="text-sm text-gray-500 mt-1">Full coverage options available.</p>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex justify-end pt-6">
                                        <Button onClick={handleNext}>Continue to Details</Button>
                                    </div>
                                </motion.div>
                            )}

                            {step === 2 && (
                                <motion.div
                                    key="step2"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="space-y-6"
                                >
                                    <h2 className="text-2xl font-bold mb-6">Customize Coverage</h2>

                                    <div className="grid md:grid-cols-2 gap-6">
                                        <Input label="Sum Insured (ETB)" type="number" placeholder="e.g. 500000" {...register("sumInsured")} />
                                        <Input label="Start Date" type="date" {...register("inceptionDate")} />
                                    </div>

                                    {/* Dynamic Fields */}
                                    <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 space-y-4">
                                        <h3 className="font-bold text-gray-700">Risk Details</h3>
                                        {formValues.lineOfBusiness === 'motor' && (
                                            <div className="grid md:grid-cols-2 gap-4">
                                                <Input label="Car Make" {...register("make")} placeholder="Toyota" />
                                                <Input label="Car Model" {...register("model")} placeholder="Corolla" />
                                                <Input label="Year" type="number" placeholder="e.g. 2022" {...register("yearOfManufacture")} />
                                                <div>
                                                    <label className="label">Usage</label>
                                                    <select {...register("usage")} className="input-field w-full">
                                                        <option value="private">Private</option>
                                                        <option value="commercial">Commercial</option>
                                                    </select>
                                                </div>
                                            </div>
                                        )}
                                        {formValues.lineOfBusiness === 'property' && (
                                            <div className="grid md:grid-cols-2 gap-4">
                                                <div>
                                                    <label className="label">Property Type</label>
                                                    <select {...register("propertyType")} className="input-field w-full">
                                                        <option value="residential">Residential</option>
                                                        <option value="commercial">Commercial</option>
                                                    </select>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex justify-between pt-6">
                                        <Button variant="outline" onClick={handlePrev}>Back</Button>
                                        <Button onClick={handleNext}>Review Quote</Button>
                                    </div>
                                </motion.div>
                            )}

                            {step === 3 && (
                                <motion.div
                                    key="step3"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="space-y-8"
                                >
                                    <div className="text-center">
                                        <div className="inline-block p-4 bg-green-100 rounded-full mb-4">
                                            <SparklesIcon className="h-8 w-8 text-green-600" />
                                        </div>
                                        <h2 className="text-3xl font-bold text-gray-900">Your Quote is Ready!</h2>
                                        <p className="text-gray-500">Review your policy details below.</p>
                                    </div>

                                    <div className="bg-primary-50 border border-primary-100 rounded-2xl p-6">
                                        <div className="flex justify-between items-end">
                                            <div>
                                                <p className="text-sm font-bold text-primary-600 uppercase tracking-wide">Total Premium</p>
                                                <div className="text-4xl font-extrabold text-gray-900 mt-2">
                                                    {isCalculating ? (
                                                        <span className="flex items-center gap-2 text-2xl animate-pulse text-primary-400">
                                                            <ArrowPathIcon className="h-6 w-6 animate-spin" />
                                                            Calculating...
                                                        </span>
                                                    ) : (
                                                        `ETB ${quote?.totalPayable?.toLocaleString() || '---'}`
                                                    )}
                                                </div>
                                                <p className="text-sm text-gray-500 mt-1">per year</p>
                                            </div>
                                            <div className="text-right space-y-1">
                                                <div className="text-sm text-gray-600">Base: {quote?.netPremium?.toLocaleString()}</div>
                                                <div className="text-sm text-gray-600">VAT: {quote?.vat?.toLocaleString()}</div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex justify-between pt-6 border-t border-gray-100">
                                        <Button variant="outline" onClick={handlePrev}>Back to Edit</Button>
                                        <Button
                                            size="lg"
                                            className="px-8 shadow-xl shadow-primary-500/30"
                                            onClick={handleSubmit(handlePurchase)}
                                            isLoading={isPurchasing}
                                        >
                                            Confirm & Request Review
                                        </Button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </Card>
                </div>

                {/* Sidebar Summary */}
                <div className="hidden lg:block">
                    <Card className="sticky top-6 p-6 border-t-4 border-primary-500">
                        <h3 className="font-bold text-gray-900 mb-4">Summary</h3>
                        <dl className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Product</dt>
                                <dd className="font-medium capitalize">{formValues.lineOfBusiness}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Sum Insured</dt>
                                <dd className="font-medium">{parseInt(formValues.sumInsured).toLocaleString()} ETB</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-gray-500">Start Date</dt>
                                <dd className="font-medium">{formValues.inceptionDate}</dd>
                            </div>
                        </dl>
                        {isCalculating && (
                            <div className="mt-4 p-3 bg-yellow-50 text-yellow-700 text-xs rounded-lg flex items-center">
                                <ArrowPathIcon className="h-4 w-4 mr-2 animate-spin" />
                                Updating price...
                            </div>
                        )}
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default NewPolicyPage;
