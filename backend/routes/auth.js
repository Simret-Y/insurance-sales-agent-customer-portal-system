import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Agent from "../models/Agent.js";
import * as otplib from 'otplib';
import qrcode from 'qrcode';
import { authMiddleware } from "../middleware/auth.js";
import { logAudit } from "../middleware/audit.js";
import upload from "../middleware/upload.js";
import { generateOTP, sendEmailOTP, sendSMSOTP } from "../services/verificationService.js";
import fs from "fs";
import path from "path";

const router = express.Router();

console.log('Auth routes loaded');

// ... (retain generateToken) ...
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "fallback_secret_do_not_use_in_prod", {
    expiresIn: "30d",
  });
};

// @route   POST /api/auth/register
// @desc    Register a new user
// @access  Public
router.post("/register", upload.single("profilePicture"), async (req, res) => {
  const requestId = req.requestId || 'reg-' + Math.random().toString(36).substring(7);
  const logToRuntime = (msg) => {
    try { fs.appendFileSync(path.join(process.cwd(), "runtime_errors.log"), `[${new Date().toISOString()}] [REGISTRATION] [${requestId}] ${msg}\n`); } catch (e) { }
  };

  try {
    const { fullName, email, password, phone, role, address } = req.body;
    logToRuntime(`Registration attempt: email=${email}, name=${fullName}`);

    // Check System Config for Registration
    const SystemConfig = (await import("../models/SystemConfig.js")).default;
    const registrationConfig = await SystemConfig.findOne({ key: 'self_registration' });
    if (registrationConfig && registrationConfig.value === false) {
      logToRuntime(`Registration blocked: self_registration is disabled`);
      return res.status(403).json({ message: "Self-registration is currently disabled by administrator." });
    }

    // Validate profile picture (Required)
    if (!req.file) {
      logToRuntime(`Registration failed: Profile picture missing`);
      return res.status(400).json({ message: "Profile picture is required" });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      logToRuntime(`Registration failed: User ${email} already exists`);
      return res.status(400).json({ message: "User already exists" });
    }

    // Create user
    const user = new User({
      fullName,
      email,
      password,
      phone,
      role: role || "customer",
      address,
      profilePicture: {
        url: `/uploads/profiles/${req.file.filename}`,
        publicId: req.file.filename
      },
      isActive: false, // Inactive until OTP verified
      isVerified: false
    });

    // Generate Email OTP
    const emailOTP = generateOTP();

    // Set token and expiry (10 minutes)
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    user.security.emailVerificationToken = emailOTP;
    user.security.emailVerificationExpires = otpExpiry;

    await user.save({ validateBeforeSave: false });
    logToRuntime(`User ${user._id} saved temporarily. OTP generated.`);

    // Send Email OTP
    try {
      await sendEmailOTP(user.email, emailOTP, user.fullName);
      logToRuntime(`Initial Email OTP sent to ${user.email}`);
    } catch (sendError) {
      logToRuntime(`Failed to send initial Email OTP to ${user.email}: ${sendError.message}`);
      console.error("Failed to send Email OTP during registration:", sendError.message);
      // We don't return here so user can still try to resend, but maybe we should notify?
    }

    // If agent, create agent profile
    if (role === "agent") {
      const agentId = `AG-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 1000)}`;
      await Agent.create({ userId: user._id, agentId, phoneNumber: phone });
      logToRuntime(`Agent profile created for ${user._id}`);
    }

    logToRuntime(`Registration successful for ${user._id}`);

    // Audit Log
    logAudit({ ...req, user }, "USER_REGISTER", { role });

    res.status(201).json({
      success: true,
      message: "Registration successful. Please verify your email.",
      userId: user._id,
      email: user.email,
      verificationRequired: true
    });
  } catch (error) {
    logToRuntime(`Fatal error in registration route: ${error.message}\nStack: ${error.stack}`);
    console.error("Register error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// @route   POST /api/auth/login
// @desc    Auth user & get token
// @access  Public
router.post("/login", async (req, res) => {
  try {
    const { email, password, code } = req.body; // 'code' is 2FA token

    console.log("Login attempt:", { email });

    const user = await User.findOne({ email }).select("+password +twoFactorSecret");

    if (user && (await user.comparePassword(password))) {

      // Check if user account is active
      if (!user.isActive) {
        console.log("Login blocked - account suspended:", user._id);
        logAudit(req, "LOGIN_BLOCKED_SUSPENDED", { email, userId: user._id }, "failure");
        return res.status(403).json({
          message: "Your account has been suspended. Please contact support for assistance."
        });
      }

      // Check for Maintenance Mode
      const SystemConfig = (await import("../models/SystemConfig.js")).default;
      const maintenanceConfig = await SystemConfig.findOne({ key: 'maintenance_mode' });

      if (maintenanceConfig && maintenanceConfig.value === true && user.role !== 'admin') {
        return res.status(503).json({
          message: "The portal is currently under maintenance. Please try again later."
        });
      }

      console.log("Password verified for:", user._id);

      // Check 2FA
      if (user.twoFactorEnabled) {
        if (!code) {
          return res.status(200).json({
            twoFactorRequired: true,
            message: "Please enter your 2FA code"
          });
        }

        const verified = otplib.authenticator.check(code, user.twoFactorSecret);
        if (!verified) {
          return res.status(401).json({ message: "Invalid 2FA Code" });
        }
      }

      // Update login history
      user.lastLogin = Date.now();
      user.loginHistory = user.loginHistory || [];
      user.loginHistory.push({
        ip: req.ip || req.connection.remoteAddress,
        userAgent: req.headers['user-agent'],
        timestamp: new Date()
      });
      await user.save({ validateBeforeSave: false });

      console.log("Login successful for:", user._id);

      logAudit({ ...req, user }, "USER_LOGIN", { method: user.twoFactorEnabled ? "2FA" : "Password" });

      res.json({
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        profilePicture: user.profilePicture,
        token: generateToken(user._id),
      });
    } else {
      console.log("Login failed for:", email);
      logAudit(req, "LOGIN_FAILED", { email }, "failure");
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// @route   POST /api/auth/2fa/setup
// @desc    Generate 2FA Secret and QR Code
// @access  Private
router.post("/2fa/setup", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    const secret = otplib.authenticator.generateSecret();
    const otpauth = otplib.authenticator.keyuri(user.email, 'Tsehay Insurance', secret);

    const imageUrl = await qrcode.toDataURL(otpauth);

    // Temporarily save secret (not enabled yet until verify)
    // In a stricter system, store in temporary cache. Here updating user but enabled=false
    user.twoFactorSecret = secret;
    await user.save();

    res.json({ secret, qrCode: imageUrl });
  } catch (error) {
    res.status(500).json({ message: "2FA Setup Error", error: error.message });
  }
});

// @route   POST /api/auth/2fa/verify
// @desc    Verify and Enable 2FA
// @access  Private
router.post("/2fa/verify", authMiddleware, async (req, res) => {
  try {
    const { code } = req.body;
    const user = await User.findById(req.user._id).select("+twoFactorSecret");

    const verified = otplib.authenticator.check(code, user.twoFactorSecret);
    if (verified) {
      user.twoFactorEnabled = true;
      await user.save();
      logAudit(req, "2FA_ENABLED");
      res.json({ success: true, message: "Two-Factor Authentication Enabled" });
    } else {
      res.status(400).json({ message: "Invalid Code" });
    }

  } catch (error) {
    res.status(500).json({ message: "2FA Verify Error", error: error.message });
  }
});

// @route   POST /api/auth/verify-registration
// @desc    Verify registration OTPs (Email + Phone)
// @access  Public
router.post("/verify-registration", async (req, res) => {
  try {
    const { userId, emailOTP } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: "Account already verified" });
    }

    // Check expiry
    const now = new Date();
    if (user.security.emailVerificationExpires < now) {
      return res.status(400).json({ message: "Verification code has expired. Please request a new one." });
    }

    // Verify Email OTP
    if (user.security.emailVerificationToken !== emailOTP) {
      return res.status(400).json({ message: "Invalid verification code" });
    }

    // Both verified
    user.isVerified = true;
    user.isActive = true;
    user.security.emailVerificationToken = undefined;
    user.security.emailVerificationExpires = undefined;
    user.security.phoneVerificationToken = undefined;
    user.security.phoneVerificationExpires = undefined;

    await user.save({ validateBeforeSave: false });

    console.log(`User verified: ${user._id}`);
    logAudit({ ...req, user }, "USER_VERIFIED");

    res.json({
      success: true,
      message: "Account verified successfully!",
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        profilePicture: user.profilePicture,
      },
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("Verification error:", error);
    res.status(500).json({ message: "Server error during verification" });
  }
});

// @route   POST /api/auth/resend-otp
// @desc    Resend registration OTPs
// @access  Public
router.post("/resend-otp", async (req, res) => {
  const requestId = req.requestId || 'resend-' + Math.random().toString(36).substring(7);
  const logToRuntime = (msg) => {
    try { fs.appendFileSync(path.join(process.cwd(), "runtime_errors.log"), `[${new Date().toISOString()}] [RESEND_OTP] [${requestId}] ${msg}\n`); } catch (e) { }
  };

  try {
    const { userId } = req.body;
    logToRuntime(`Resend request for user: ${userId}`);

    const user = await User.findById(userId);

    if (!user) {
      logToRuntime(`User not found: ${userId}`);
      return res.status(404).json({ message: "User not found" });
    }
    if (user.isVerified) {
      logToRuntime(`User already verified: ${userId}`);
      return res.status(400).json({ message: "User already verified" });
    }

    const emailOTP = generateOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

    user.security.emailVerificationToken = emailOTP;
    user.security.emailVerificationExpires = otpExpiry;

    await user.save({ validateBeforeSave: false });
    logToRuntime(`New OTP generated and saved for: ${user.email}`);

    try {
      await sendEmailOTP(user.email, emailOTP, user.fullName);
      logToRuntime(`Successfully sent email to: ${user.email}`);
      res.json({
        success: true,
        message: "A new verification code has been sent to your email."
      });
    } catch (e) {
      logToRuntime(`Failed to send email to ${user.email}: ${e.message}`);
      console.error("Resend Email Error:", e.message);
      res.status(500).json({
        success: false,
        message: "Failed to send verification code. Please try again later.",
        error: e.message
      });
    }
  } catch (error) {
    logToRuntime(`Fatal error in resend-otp route: ${error.message}\nStack: ${error.stack}`);
    console.error("Resend OTP Route Error:", error);
    res.status(500).json({ success: false, message: "Internal server error during resend.", error: error.message });
  }
});

export default router;