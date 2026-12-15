
import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";

import { authenticateAdmin } from "../middleware/authenticateAdmin.js";
import { verifyAdminOrigin } from "../middleware/verifyAdminOrigin.js";

const router = express.Router();

const SESSION_DURATION_MS = 15 * 60 * 1000;

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/admin",
    maxAge: SESSION_DURATION_MS,
};

const clearCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/admin",
};

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many login attempts. Try again later.",
    },
});

// LOGIN
router.post(
    "/login",
    verifyAdminOrigin,
    loginLimiter,
    async (req, res) => {
        try {
            const { email, password } = req.body ?? {};

            if (
                typeof email !== "string" ||
                typeof password !== "string" ||
                !email.trim() ||
                !password ||
                password.length > 256
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Valid email and password are required.",
                });
            }

            const emailMatches =
                email.trim().toLowerCase() ===
                process.env.ADMIN_EMAIL.trim().toLowerCase();

            // Perform the password comparison even when the email
            // does not match, reducing account-enumeration timing clues.
            const passwordMatches = await bcrypt.compare(
                password,
                process.env.ADMIN_PASSWORD_HASH
            );

            if (!emailMatches || !passwordMatches) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password.",
                });
            }

            const token = jwt.sign(
                { role: "admin" },
                process.env.JWT_SECRET,
                {
                    subject: "admin",
                    expiresIn: "15m",
                    issuer: "portfolio-api",
                    audience: "portfolio-admin",
                    algorithm: "HS256",
                }
            );

            res.cookie(
                "admin_token",
                token,
                cookieOptions
            );

            return res.status(200).json({
                success: true,
                message: "Login successful.",
                expiresIn: "15m",
            });
        } catch (error) {
            console.error("Admin login error:", error.message);

            return res.status(500).json({
                success: false,
                message: "Unable to complete login.",
            });
        }
    }
);

// CHECK CURRENT SESSION
router.get(
    "/session",
    authenticateAdmin,
    (req, res) => {
        return res.status(200).json({
            success: true,
            authenticated: true,
            admin: {
                id: req.admin.id,
                role: req.admin.role,
            },
        });
    }
);

// LOGOUT
router.post(
    "/logout",
    verifyAdminOrigin,
    (req, res) => {
        res.clearCookie(
            "admin_token",
            clearCookieOptions
        );

        return res.status(200).json({
            success: true,
            message: "Logged out successfully.",
        });
    }
);

export default router;
