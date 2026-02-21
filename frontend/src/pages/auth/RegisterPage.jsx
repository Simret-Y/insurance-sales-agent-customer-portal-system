import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useAuth } from "../../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import Card from "../../components/common/Card";
import { toast } from "react-toastify";

const schema = yup.object({
    fullName: yup.string().required("Full Name is required"),
    email: yup.string().email("Invalid email").required("Email is required"),
    phone: yup.string().matches(/^\+?[0-9]{10,13}$/, "Invalid phone number"),
    password: yup.string().min(6, "Password must be at least 6 chars").required("Password is required"),
    confirmPassword: yup.string().oneOf([yup.ref('password'), null], 'Passwords must match'),
    role: yup.string().oneOf(["customer", "agent"]).default("customer"),
}).required();

const RegisterPage = () => {
    const { register: registerUser } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const { register, handleSubmit, formState: { errors } } = useForm({
        resolver: yupResolver(schema)
    });

    const onSubmit = async (data) => {
        setLoading(true);

        // Send plan object as we removed profile picture upload from registration
        const result = await registerUser({
            fullName: data.fullName,
            email: data.email,
            phone: data.phone,
            password: data.password,
            role: data.role
        });

        setLoading(false);

        if (result.success) {
            if (result.verificationRequired) {
                toast.info("Registration successful! Please verify your account.");
                navigate("/verify-registration", { state: { userId: result.userId, email: data.email, phone: data.phone } });
            } else {
                toast.success("Account created successfully!");
                navigate("/dashboard");
            }
        } else {
            toast.error(result.message);
        }
    };

    return (
        <div className="min-h-[80vh] flex items-center justify-center pt-40 pb-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
            <Card className="max-w-md w-full p-8 shadow-lg border-t-4 border-secondary-500">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-900">Create Account</h2>
                    <p className="mt-2 text-sm text-gray-600">Join Tsehay Insurance Digital</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <Input
                        label="Full Name"
                        placeholder="e.g. John Doe"
                        {...register("fullName")}
                        error={errors.fullName?.message}
                    />

                    <Input
                        label="Email Address"
                        type="email"
                        placeholder="e.g. john@example.com"
                        {...register("email")}
                        error={errors.email?.message}
                    />

                    <Input
                        label="Phone Number"
                        type="tel"
                        placeholder="+251 912 345 678"
                        {...register("phone")}
                        error={errors.phone?.message}
                    />

                    <Input
                        label="Password"
                        type="password"
                        placeholder="Create a password"
                        {...register("password")}
                        error={errors.password?.message}
                    />

                    <Input
                        label="Confirm Password"
                        type="password"
                        placeholder="Confirm your password"
                        {...register("confirmPassword")}
                        error={errors.confirmPassword?.message}
                    />

                    <Button type="submit" variant="primary" className="w-full bg-secondary-600 hover:bg-secondary-700" isLoading={loading}>
                        Register
                    </Button>
                </form>

                <div className="mt-6 text-center text-sm">
                    <p className="text-gray-600">
                        Already have an account?{" "}
                        <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500">
                            Sign in
                        </Link>
                    </p>
                </div>
            </Card>
        </div>
    );
};

export default RegisterPage;
