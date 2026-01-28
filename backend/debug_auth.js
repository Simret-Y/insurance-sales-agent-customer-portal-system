import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, ".env") });

const debugUser = async () => {
    try {
        const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/tsehay-insurance";
        await mongoose.connect(uri);
        console.log("Connected to MongoDB");

        const email = "finance@tsehay.com";
        const password = "password123";

        const user = await User.findOne({ email }).select("+password");

        if (!user) {
            console.log("DEBUG: User NOT found in database.");
        } else {
            console.log("DEBUG: User found.");
            console.log("DEBUG: Role:", user.role);
            console.log("DEBUG: isVerified:", user.isVerified);
            console.log("DEBUG: isActive:", user.isActive);

            const isMatch = await user.comparePassword(password);
            console.log("DEBUG: Password match result:", isMatch);

            if (!isMatch) {
                console.log("DEBUG: Manual comparison...");
                const manualMatch = await bcrypt.compare(password, user.password);
                console.log("DEBUG: Manual bcrypt.compare:", manualMatch);
            }
        }

        process.exit(0);
    } catch (error) {
        console.error("Debug Error:", error);
        process.exit(1);
    }
};

debugUser();
