import React, { useState, useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import { useNavigate, useParams } from "react-router-dom";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import Stepper from "../../components/ui/Stepper";
import { toast } from "react-toastify";
import moment from "moment";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowPathIcon, SparklesIcon, ShieldCheckIcon, CalendarIcon, CurrencyDollarIcon, DocumentTextIcon } from "@heroicons/react/24/outline";

const RenewPolicyPage = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const [policy, setPolicy] = useState(null);
    const [loading, setLoading] = useState(true);
    const [quote, setQuote] = useState(null);
    const [isCalculating, setIsCalculating] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { register, handleSubmit, control, setValue, getValues, formState: { errors } } = useForm({
        mode: 'onChange'
    });

    const formValues = useWatch({ control });

    // Fetch existing policy
    useEffect(() => {
        const fetchPolicy = async () => {
            try {
                setLoading(true);
                const res = await api.get(`/policies/${id}`);
                const p = res.data.policy;
                setPolicy(p);

                // Set default values for renewal
                setValue("sumInsured", p.sumInsured);
                setValue("inceptionDate", moment(p.expiryDate).format("YYYY-MM-DD"));
                setValue("expiryDate", moment(p.expiryDate).add(1, 'year').format("YYYY-MM-DD"));
            } catch (error) {
                toast.error("Failed to load policy details");
                navigate("/dashboard/policies");
            } finally {
                setLoading(false);
            }
        };
        fetchPolicy();
    }, [id, navigate, setValue]);

    // Recalculate Quote
    useEffect(() => {
        if (!formValues.sumInsured || !policy) return;

        const fetchQuote = async () => {
            setIsCalculating(true);
            try {
                const payload = {
                    lineOfBusiness: policy.lineOfBusiness,
                    sumInsured: parseFloat(formValues.sumInsured),
                    inceptionDate: formValues.inceptionDate,
                    expiryDate: formValues.expiryDate,
                    riskDetails: policy.riskDetailsMotor || policy.riskDetailsProperty || {}
                };
                const res = await api.post("/policies/simulate", payload);
                setQuote(res.data.quote);
            } catch (error) {
                console.error("Quote Error", error);
            } finally {
                setIsCalculating(false);
            }
        };

        const timer = setTimeout(fetchQuote, 800);
        return () => clearTimeout(timer);
    }, [formValues.sumInsured, formValues.inceptionDate, formValues.expiryDate, policy]);

    const handleNext = () => setStep(s => s + 1);
    const handlePrev = () => setStep(s => s - 1);

    const onSubmit = async (data) => {
        setIsSubmitting(true);
        try {
            const payload = {
                sumInsured: data.sumInsured,
                inceptionDate: data.inceptionDate,
                expiryDate: data.expiryDate,
                reason: "Standard Renewal",
                // Pass renewal proposal flag if backend supports it or use a specific route
            };

            // We use the renew endpoint which we will update to handle "Proposal" status
            const res = await api.post(`/policies/${id}/renew`, payload);

            toast.success("Renewal Proposal Submitted to Underwriter!");
            navigate(`/dashboard/policies/${res.data.newPolicy._id}`);
        } catch (error) {
            toast.error(error.response?.data?.message || "Renewal Request Failed");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) return <div className="p-20 text-center animate-pulse text-gray-400">Loading Policy Data...</div>;

    return (
        <div className="max-w-4xl mx-auto pb-20">
            <div className="text-center mb-12">
                <div className="inline-flex items-center justify-center p-3 bg-emerald-100 rounded-full mb-4">
                    <ArrowPathIcon className="h-8 w-8 text-emerald-600" />
                </div>
                <h1 className="text-4xl font-extrabold text-gray-900 font-heading mb-2">
                    Policy Renewal Portal
                </h1>
                <p className="text-gray-500">
                    Renewing <span className="font-bold text-gray-900">#{policy?.policyNumber}</span> - {policy?.productName}
                </p>
            </div>

            <div className="flex justify-center mb-12">
                <Stepper currentStep={step} totalSteps={2} />
            </div>

            <Card className="p-8">
                <AnimatePresence mode="wait">
                    {step === 1 && (
                        <motion.div
                            key="step1"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="space-y-8"
                        >
                            <div className="grid md:grid-cols-2 gap-8">
                                <div className="space-y-6">
                                    <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                        <DocumentTextIcon className="h-5 w-5 text-primary-500" />
                                        Adjust Coverage
                                    </h3>
                                    <Input
                                        label="New Sum Insured (ETB)"
                                        type="number"
                                        {...register("sumInsured", { required: true })}
                                        helperText="You can adjust the value for the next period."
                                    />
                                    <div className="grid grid-cols-2 gap-4">
                                        <Input label="Start Date" type="date" {...register("inceptionDate")} />
                                        <Input label="End Date" type="date" {...register("expiryDate")} />
                                    </div>
                                </div>

                                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                                    <h3 className="font-bold text-slate-700 mb-4 uppercase text-xs tracking-widest">Previous Exposure</h3>
                                    <dl className="space-y-4">
                                        <div className="flex justify-between">
                                            <dt className="text-slate-500 text-sm">Last Sum Insured</dt>
                                            <dd className="font-bold">ETB {policy.sumInsured?.toLocaleString()}</dd>
                                        </div>
                                        <div className="flex justify-between">
                                            <dt className="text-slate-500 text-sm">Last Premium</dt>
                                            <dd className="font-bold text-primary-600">ETB {policy.premiumBreakdown?.totalPayable?.toLocaleString()}</dd>
                                        </div>
                                        <div className="flex justify-between">
                                            <dt className="text-slate-500 text-sm">Original Inception</dt>
                                            <dd className="font-medium text-sm">{moment(policy.inceptionDate).format("MMM DD, YYYY")}</dd>
                                        </div>
                                    </dl>
                                </div>
                            </div>

                            <div className="flex justify-end pt-6 border-t border-gray-100">
                                <Button onClick={handleNext}>Next: Review Quote</Button>
                            </div>
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div
                            key="step2"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            className="space-y-8 text-center"
                        >
                            <div className="max-w-md mx-auto">
                                <SparklesIcon className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
                                <h2 className="text-2xl font-bold">Estimated Renewal Quote</h2>
                                <p className="text-gray-500">Based on your adjusted coverage and current market rates.</p>
                            </div>

                            <div className="bg-primary-600 text-white rounded-3xl p-10 shadow-xl shadow-primary-200 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 opacity-10">
                                    <CurrencyDollarIcon className="h-32 w-32" />
                                </div>
                                <p className="text-primary-100 uppercase tracking-widest font-bold text-xs mb-2">New Annual Premium</p>
                                <div className="text-5xl font-black mb-2">
                                    {isCalculating ? "..." : `ETB ${quote?.totalPayable?.toLocaleString() || '---'}`}
                                </div>
                                <p className="text-primary-100 text-sm">Includes VAT and administration fees</p>
                            </div>

                            <div className="bg-yellow-50 border border-yellow-100 p-4 rounded-xl text-yellow-800 text-sm flex items-start gap-3 text-left">
                                <ShieldCheckIcon className="h-5 w-5 mt-0.5 flex-shrink-0" />
                                <p>
                                    <strong>Renewal Proposal:</strong> This request will be sent to our underwriting department for final verification. Once approved, you will receive a notification to complete the payment.
                                </p>
                            </div>

                            <div className="flex justify-between pt-6">
                                <Button variant="outline" onClick={handlePrev}>Back to Edit</Button>
                                <Button
                                    size="lg"
                                    onClick={handleSubmit(onSubmit)}
                                    isLoading={isSubmitting}
                                    className="px-10"
                                >
                                    Submit Renewal Proposal
                                </Button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </Card>
        </div>
    );
};

export default RenewPolicyPage;
