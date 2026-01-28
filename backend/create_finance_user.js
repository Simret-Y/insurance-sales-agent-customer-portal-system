import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });

const createFinanceManager = async () => {
    try {
        const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/tsehayInsurance";
        await mongoose.connect(uri);
        console.log("Connected to MongoDB: " + uri);

        const email = "finance@tsehay.com";
        const password = "password123";
        const fullName = "Tsehay Finance Manager";

        // Check if user already exists
        let user = await User.findOne({ email });
        if (user) {
            console.log("Finance Manager already exists. Updating role...");
            user.role = "finance_manager";
            user.password = password; // Also reset password to be sure
            await user.save();
        } else {
            user = new User({
                fullName,
                email,
                phone: "+251911223344",
                password: password,
                role: "finance_manager",
                isVerified: true,
                dateOfBirth: new Date(1990, 0, 1)
            });

            await user.save();
            console.log("Finance Manager created successfully!");
        }

        console.log("\n--- TEST CREDENTIALS ---");
        console.log("Email: " + email);
        console.log("Password: " + password);
        console.log("Role: finance_manager");
        console.log("------------------------\n");

        process.exit(0);
    } catch (error) {
        console.error("Error creating Finance Manager:", error);
        process.exit(1);
    }
};

createFinanceManager();
