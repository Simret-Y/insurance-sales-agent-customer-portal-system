import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

const Button = ({
    children,
    variant = "primary",
    size = "md",
    className,
    isLoading,
    disabled,
    type = "button",
    ...props
}) => {
    const baseStyles = "inline-flex items-center justify-center rounded-xl font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95";

    const variants = {
        primary: "bg-accent-600 text-white hover:bg-accent-700 shadow-lg shadow-accent-600/20 focus:ring-accent-500",
        secondary: "bg-primary-900 text-white hover:bg-primary-800 shadow-lg shadow-primary-900/20 focus:ring-primary-900",
        outline: "bg-transparent text-primary-900 border-2 border-primary-900 hover:bg-primary-50 focus:ring-primary-900",
        ghost: "text-secondary-600 hover:bg-secondary-100 focus:ring-secondary-300",
        danger: "bg-status-error text-white hover:bg-red-700 focus:ring-red-500",
    };

    const sizes = {
        sm: "px-4 py-2 text-sm",
        md: "px-6 py-3 text-base",
        lg: "px-8 py-4 text-lg",
    };

    return (
        <button
            type={type}
            className={twMerge(baseStyles, variants[variant], sizes[size], className)}
            disabled={disabled || isLoading}
            {...props}
        >
            {isLoading && (
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
            )}
            {children}
        </button>
    );
};

export default Button;
