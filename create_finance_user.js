import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./backend/models/User.js";
import dotenv from "dotenv";

dotenv.config();

const createFinanceManager = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB");

        const email = "finance@tsehay.com";
        const password = "password123";
        const fullName = "Tsehay Finance Manager";

        // Check if user already exists
        let user = await User.findOne({ email });
        if (user) {
            console.log("Finance Manager already exists. Updating role...");
            user.role = "finance_manager";
            await user.save();
        } else {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(password, salt);

            user = new User({
                fullName,
                email,
                password: hashedPassword,
                role: "finance_manager",
                isVerified: true
            });

            await user.save();
            console.log("Finance Manager created successfully!");
        }

        console.log("\n--- TEST CREDENTIALS ---");
        console.log("Email: " + email);
        console.log("Password: " + password);
        console.log("------------------------\n");

        process.exit(0);
    } catch (error) {
        console.error("Error creating Finance Manager:", error);
        process.exit(1);
    }
};

createFinanceManager();
