import React from "react";
import Input from "../../common/Input";

const MotorClaimForm = ({ register, errors }) => {
    return (
        <div className="space-y-8 animate-fade-in">
            {/* Insured Vehicle Section */}
            <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-primary-500 pl-3">Insured Vehicle Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Input label="Vehicle Model" {...register("vehicleModel", { required: "Model is required" })} error={errors.vehicleModel} />
                    <Input label="Year of Manufacture" type="number" {...register("vehicleYear")} />
                    <Input label="Plate No." {...register("vehiclePlate", { required: "Plate No. is required" })} error={errors.vehiclePlate} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                    <Input label="Chassis No." {...register("vehicleChassis")} />
                    <Input label="Purpose of Use" placeholder="e.g. Private, Commercial" {...register("vehiclePurpose")} />
                    <Input label="Carrying Capacity" {...register("vehicleCapacity")} />
                </div>
            </div>

            {/* Driver Section */}
            <div className="pt-6 border-t border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-blue-500 pl-3">Driver Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input label="Driver's Full Name" {...register("driverName", { required: "Driver name is required" })} error={errors.driverName} />
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Driving</label>
                        <select {...register("driverReason")} className="input-field w-full p-2.5 bg-white border border-gray-300 rounded-lg">
                            <option value="owner">Policy Holder / Owner</option>
                            <option value="employee">Employee</option>
                            <option value="rented">Rented / Hired</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                    <Input label="License No." {...register("driverLicense")} />
                    <Input label="Grade" {...register("driverLicenseGrade")} />
                    <Input label="Expiry Date" type="date" {...register("driverLicenseExpiry")} />
                </div>
                <div className="mt-6">
                    <Input label="Driver Address" placeholder="Town, K/Ketema, Kebele..." {...register("driverAddress")} />
                </div>
            </div>

            {/* Accident Specifics */}
            <div className="pt-6 border-t border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-orange-500 pl-3">Accident Specifics</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Input label="Speed (km/h)" type="number" {...register("accidentSpeed")} />
                    <Input label="Distance from Near Side" {...register("accidentDistance")} />
                    <Input label="Visibility/Road Conditions" {...register("accidentConditions")} />
                </div>
            </div>

            {/* Other Parties */}
            <div className="pt-6 border-t border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-purple-500 pl-3">Third Party Involved</h3>
                <div className="space-y-4">
                    <p className="text-sm text-slate-500 italic">Provide details of the other vehicle(s) or property involved.</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input label="Other Owner & Driver Names" {...register("thirdPartyNames")} />
                        <Input label="Other Insurance Co." {...register("thirdPartyInsurance")} />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input label="Other Plate No." {...register("thirdPartyPlate")} />
                        <Input label="Sticker No." {...register("thirdPartySticker")} />
                    </div>
                </div>
            </div>

            {/* Police & Witnesses */}
            <div className="pt-6 border-t border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-gray-500 pl-3">Legal & Witnesses</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Input label="Police Station" {...register("policeStation")} />
                    <Input label="Officer Name" {...register("policeOfficer")} />
                    <Input label="Officer ID No." {...register("policeIdNo")} />
                </div>
                <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Witnesses (Name & Address)</label>
                    <textarea
                        {...register("witnesses")}
                        rows={3}
                        className="block w-full rounded-lg border-gray-300 shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                        placeholder="List any independent witnesses or persons in your vehicle..."
                    ></textarea>
                </div>
            </div>
        </div>
    );
};

export default MotorClaimForm;
