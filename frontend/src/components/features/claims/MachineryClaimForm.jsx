import React from "react";
import Input from "../../common/Input";

const MachineryClaimForm = ({ register, errors }) => {
    return (
        <div className="space-y-8 animate-fade-in">
            {/* Equipment Section */}
            <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-primary-500 pl-3">Equipment Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input label="Type of Machinery" placeholder="e.g. Excavator, Crane" {...register("machineryType", { required: "Type is required" })} error={errors.machineryType} />
                    <Input label="Make / Model No." {...register("machineryModel")} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                    <Input label="Plate No. / Serial No." {...register("machineryID", { required: "ID/Serial is required" })} error={errors.machineryID} />
                    <Input label="Year of Make" type="number" {...register("machineryYear")} />
                    <Input label="Registration Serial" {...register("machinerySerial")} />
                </div>
            </div>

            {/* Operator Section */}
            <div className="pt-6 border-t border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-blue-500 pl-3">Operator / Driver Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input label="Operator Full Name" {...register("operatorName", { required: "Name is required" })} error={errors.operatorName} />
                    <Input label="Operator Address" {...register("operatorAddress")} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                    <Input label="License Number" {...register("operatorLicense")} />
                    <Input label="License Grade" {...register("operatorGrade")} />
                    <Input label="Expiry Date" type="date" {...register("operatorExpiry")} />
                </div>
            </div>

            {/* Damage Details */}
            <div className="pt-6 border-t border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-red-500 pl-3">Specific Damage Details</h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Damage to Insured Machinery (Own Damage)</label>
                        <textarea {...register("ownDamageDetails")} rows={2} className="block w-full rounded-lg border-gray-300 shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"></textarea>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Third Party Property Damage (Name & Address)</label>
                        <textarea {...register("thirdPartyPropertyDamage")} rows={2} className="block w-full rounded-lg border-gray-300 shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"></textarea>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Body Injury (Name & Address of Injured)</label>
                        <textarea {...register("bodyInjuryDetails")} rows={2} className="block w-full rounded-lg border-gray-300 shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"></textarea>
                    </div>
                </div>
            </div>

            {/* Context */}
            <div className="pt-6 border-t border-slate-100">
                <Input label="Police Station Involved" {...register("policeStation")} />
            </div>
        </div>
    );
};

export default MachineryClaimForm;
