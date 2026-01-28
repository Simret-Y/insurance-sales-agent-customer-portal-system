import React from "react";
import FinancialManager from "../../components/dashboard/admin/FinancialManager";

const LedgerPage = () => {
    return (
        <div className="animate-fade-in p-2">
            <div className="mb-6">
                <h1 className="text-3xl font-black text-gray-900">Financial Ledger</h1>
                <p className="text-gray-500 mt-1">Audit transactions, manage collections, and run daily reconciliations.</p>
            </div>
            <FinancialManager />
        </div>
    );
};

export default LedgerPage;
