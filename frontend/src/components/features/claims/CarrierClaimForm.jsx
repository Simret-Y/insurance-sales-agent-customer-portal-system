import React from "react";
import Input from "../../common/Input";

const CarrierClaimForm = ({ register, errors }) => {
    return (
        <div className="space-y-8 animate-fade-in">
            {/* Cargo Details */}
            <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-primary-500 pl-3">Cargo Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input label="Type of Cargo" placeholder="e.g. Electronics, Grain, Cement" {...register("cargoType", { required: "Cargo type is required" })} error={errors.cargoType} />
                    <Input label="Quantity (Weight/Units)" {...register("cargoQuantity")} />
                </div>
                <div className="mt-6">
                    <Input label="Types of Crane / Equipment needed to lift" placeholder="If applicable for recovery" {...register("craneNeeded")} />
                </div>
            </div>

            {/* Transport Details */}
            <div className="pt-6 border-t border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-blue-500 pl-3">Transit Particulars</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input label="Vehicle Plate Number" {...register("vehiclePlate", { required: "Plate number is required" })} error={errors.vehiclePlate} />
                    <Input label="Driver's Full Name" {...register("driverName")} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                    <Input label="Driver License No" {...register("driverLicense")} />
                    <Input label="License Grade" {...register("driverGrade")} />
                    <Input label="License Expiry" type="date" {...register("driverExpiry")} />
                </div>
                <div className="mt-6">
                    <Input label="Driver Address & Phone" {...register("driverContact")} />
                </div>
            </div>

            {/* Damage Details */}
            <div className="pt-6 border-t border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-red-500 pl-3">Extent of Damage</h3>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Detailed Explanation of Damage on Cargo</label>
                    <textarea {...register("cargoDamageExtent")} rows={4} className="block w-full rounded-lg border-gray-300 shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm" placeholder="Explain the nature and scale of the loss..."></textarea>
                </div>
            </div>

            {/* Investigation */}
            <div className="pt-6 border-t border-slate-100">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input label="Police Station Name" {...register("policeStation")} />
                    <Input label="Police Officer's Name" {...register("policeOfficer")} />
                </div>
            </div>
        </div>
    );
};

export default CarrierClaimForm;
