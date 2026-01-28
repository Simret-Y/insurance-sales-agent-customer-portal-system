import {
    TruckIcon,
    HomeIcon,
    LifebuoyIcon,
    BriefcaseIcon,
    ShieldCheckIcon,
    UserGroupIcon,
    BuildingOfficeIcon,
    BanknotesIcon
} from "@heroicons/react/24/outline";

export const PRODUCTS = {
    // --- MOTOR / VEHICLE ---
    "auto": {
        title: "Private Auto Insurance",
        category: "Motor",
        icon: TruckIcon,
        description: "Comprehensive protection for your personal vehicle against accidents, theft, and third-party liabilities.",
        benefits: [
            "Coverage for own damage & third-party liability",
            "Theft and fire protection",
            "Passenger accident cover",
            "Free towing services"
        ],
        formSchema: [
            { id: "make", label: "Vehicle Make", type: "text", placeholder: "e.g., Toyota" },
            { id: "model", label: "Vehicle Model", type: "text", placeholder: "e.g., Corolla" },
            { id: "year", label: "Year of Manufacture", type: "number", placeholder: "e.g., 2020" },
            { id: "value", label: "Estimated Value (ETB)", type: "number", placeholder: "e.g., 1,500,000" },
            { id: "usage", label: "Vehicle Usage", type: "select", options: ["Private", "Commercial", "Rental"] }
        ]
    },
    "motor-commercial": {
        title: "Commercial Auto Insurance",
        category: "Motor",
        icon: TruckIcon,
        description: "Secure your business fleet. tailored coverage for trucks, vans, and service vehicles.",
        benefits: [
            "Fleet discounts available",
            "Cargo protection options",
            "Driver liability coverage"
        ],
        formSchema: [
            { id: "fleetSize", label: "Fleet Size", type: "number", placeholder: "Number of vehicles" },
            { id: "vehicleType", label: "Primary Vehicle Type", type: "select", options: ["Trucks", "Vans", "Taxis", "Mixed"] },
            { id: "totalValue", label: "Total Fleet Value (ETB)", type: "number" },
            { id: "usage", label: "Primary Usage", type: "text", placeholder: "e.g., Logistics" }
        ]
    },

    // --- PROPERTY ---
    "home": {
        title: "Homeowners Insurance",
        category: "Property",
        icon: HomeIcon,
        description: "Protect your home and personal belongings against fire, burglary, and natural disasters.",
        benefits: [
            "Covers structural damage",
            "Personal belongings protection",
            "Liability coverage for guests"
        ],
        formSchema: [
            { id: "propertyType", label: "Property Type", type: "select", options: ["Villa", "Apartment", "Condominium"] },
            { id: "location", label: "City / Sub-City", type: "text" },
            { id: "houseValue", label: "Building Value (ETB)", type: "number" },
            { id: "contentValue", label: "Contents Value (ETB)", type: "number" },
            { id: "security", label: "Security Features", type: "select", options: ["None", "Guards", "Alarm System", "CCTV"] }
        ]
    },
    "fire": {
        title: "Fire & Lightning Insurance",
        category: "Property",
        icon: BuildingOfficeIcon,
        description: "Essential coverage for businesses and homes against destruction by fire and lightning strikes.",
        benefits: [
            "Rapid claims settlement",
            "Includes smoke damage",
            "Optional flood coverage"
        ],
        formSchema: [
            { id: "buildingType", label: "Building Construction", type: "select", options: ["Concrete", "Wood", "Metal", "Mixed"] },
            { id: "occupancy", label: "Occupancy Type", type: "select", options: ["Office", "Warehouse", "Factory", "Retail"] },
            { id: "sumInsured", label: "Total Sum Insured (ETB)", type: "number" }
        ]
    },

    // --- MARINE ---
    "marine-cargo": {
        title: "Marine Cargo Insurance",
        category: "Marine",
        icon: LifebuoyIcon,
        description: "Coverage for goods in transit by sea, air, or land. Essential for importers and exporters.",
        benefits: [
            "All-Risk coverage available (Clause A)",
            "Door-to-door protection",
            "Covers loading/unloading risks"
        ],
        formSchema: [
            { id: "cargoType", label: "Type of Cargo", type: "text", placeholder: "e.g., Electronics, Coffee" },
            { id: "voyageFrom", label: "Voyage From", type: "text", placeholder: "e.g., Shanghai" },
            { id: "voyageTo", label: "Voyage To", type: "text", placeholder: "e.g., Mojo Dry Port" },
            { id: "transportMode", label: "Mode of Transport", type: "select", options: ["Sea", "Air", "Road", "Rail"] },
            { id: "invoiceValue", label: "Invoice Value (ETB/USD)", type: "number" }
        ]
    },

    // --- ENGINEERING ---
    "engineering": {
        title: "Contractors All Risk (CAR)",
        category: "Engineering",
        icon: BriefcaseIcon,
        description: "Comprehensive protection for construction projects, covering material damage and third-party injury.",
        benefits: [
            "Covers contract works",
            "Construction plant & equipment",
            "Third party liability included"
        ],
        formSchema: [
            { id: "contractTitle", label: "Project Title", type: "text" },
            { id: "contractValue", label: "Total Contract Value (ETB)", type: "number" },
            { id: "duration", label: "Project Duration (Months)", type: "number" },
            { id: "contractorName", label: "Contractor Name", type: "text" }
        ]
    },

    // --- BONDS & FINANCIAL ---
    "bonds": {
        title: "Performance Bond",
        category: "Bonds",
        icon: ShieldCheckIcon,
        description: "A guarantee that a contractor will complete a project according to the terms of the contract.",
        benefits: [
            "Accepted by all major banks/government",
            "Fast processing",
            "Competitive rates"
        ],
        formSchema: [
            { id: "bondAmount", label: "Bond Amount Needed (ETB)", type: "number" },
            { id: "contractType", label: "Type of Contract", type: "select", options: ["Construction", "Supply", "Service"] },
            { id: "obligee", label: "Obligee (Beneficiary)", type: "text", placeholder: "e.g., ERA, Ministry of Education" }
        ]
    },
    "money": {
        title: "Money Insurance",
        category: "Bonds",
        icon: BanknotesIcon,
        description: "Covers loss of money in transit, in safe, or on premises.",
        benefits: [
            "Cash in transit cover",
            "Cash in safe cover",
            "Hold-up protection"
        ],
        formSchema: [
            { id: "cashInTransit", label: "Limit for Cash in Transit (ETB)", type: "number" },
            { id: "cashInSafe", label: "Limit for Cash in Safe (ETB)", type: "number" },
            { id: "businessNature", label: "Nature of Business", type: "text" }
        ]
    },

    // --- LIFE & HEALTH ---
    "term-life": {
        title: "Term Life Insurance",
        category: "Life",
        icon: UserGroupIcon,
        description: "Financial protection for your loved ones for a specific period of time.",
        benefits: [
            "High coverage, low premiums",
            "Tax benefits",
            "Critical illness riders available"
        ],
        formSchema: [
            { id: "dob", label: "Date of Birth", type: "date" },
            { id: "gender", label: "Gender", type: "select", options: ["Male", "Female"] },
            { id: "smoker", label: "Smoker Status", type: "select", options: ["Non-Smoker", "Smoker"] },
            { id: "coverageAmount", label: "Coverage Amount (ETB)", type: "number" },
            { id: "termLength", label: "Term Length (Years)", type: "select", options: ["5", "10", "15", "20"] }
        ]
    },

    // Fallback for others to prevent crashes
    "default": {
        title: "General Insurance Request",
        category: "General",
        icon: ShieldCheckIcon,
        description: "Tell us what you need, and we'll craft a policy for you.",
        benefits: ["Tailored coverage", "Expert advice", "Fast claims"],
        formSchema: [
            { id: "requirements", label: "Describe your insurance needs", type: "textarea" },
            { id: "contactTime", label: "Best time to contact", type: "text" }
        ]
    }
};
