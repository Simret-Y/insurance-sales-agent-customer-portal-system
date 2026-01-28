import React from "react";
import Input from "../../common/Input";

const WorkmenClaimForm = ({ register, errors }) => {
    return (
        <div className="space-y-8 animate-fade-in">
            {/* Employer Details */}
            <div>
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-primary-500 pl-3">Employer / Activity Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input label="Employer Name (if business)" {...register("employerName")} />
                    <Input label="Nature of Business / Activity" placeholder="e.g. Construction, Manufacturing" {...register("employerActivity")} />
                </div>
            </div>

            {/* Injured Person Info */}
            <div className="pt-6 border-t border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-blue-500 pl-3">Injured Person Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input label="Full Name of Injured" {...register("employeeName", { required: "Name is required" })} error={errors.employeeName} />
                    <Input label="Date of Birth" type="date" {...register("employeeDOB")} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                    <Input label="Category of Work" placeholder="Job title / Role" {...register("employeeCategory")} />
                    <Input label="Registration Number" {...register("employeeID")} />
                    <Input label="In Service From (Start Date)" type="date" {...register("employeeStartDate")} />
                </div>
            </div>

            {/* Financials & Incident timeline */}
            <div className="pt-6 border-t border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-green-500 pl-3">Financials & Incident Log</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input label="Daily Wage (Birr)" type="number" {...register("dailyWage")} />
                    <Input label="Monthly Salary (Birr)" type="number" {...register("monthlySalary")} />
                </div>
                <div className="mt-6">
                    <Input label="When was Employer informed of accident?" type="datetime-local" {...register("employerNotifiedAt")} />
                </div>
            </div>

            {/* Preliminary Medical/Injury */}
            <div className="pt-6 border-t border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4 border-l-4 border-red-500 pl-3">Preliminary Injury Details</h3>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Brief Description of Injury / Disease</label>
                        <textarea {...register("injuryDescription")} rows={3} className="block w-full rounded-lg border-gray-300 shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"></textarea>
                    </div>
                </div>
            </div>

            {/* Witnesses */}
            <div className="pt-6 border-t border-slate-100">
                <label className="block text-sm font-medium text-gray-700 mb-1">Witnesses (Name & Contact)</label>
                <textarea
                    {...register("witnesses")}
                    rows={2}
                    className="block w-full rounded-lg border-gray-300 shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                    placeholder="List anyone who saw the incident..."
                ></textarea>
            </div>
        </div>
    );
};

export default WorkmenClaimForm;
