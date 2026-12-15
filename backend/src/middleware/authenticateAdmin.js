
import jwt from "jsonwebtoken";

export function authenticateAdmin(req, res, next) {
    const token = req.cookies?.admin_token;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Authentication required.",
        });
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ["HS256"],
                issuer: "portfolio-api",
                audience: "portfolio-admin",
            }
        );

        if (
            decoded.sub !== "admin" ||
            decoded.role !== "admin"
        ) {
            return res.status(403).json({
                success: false,
                message: "Admin access required.",
            });
        }

        req.admin = {
            id: decoded.sub,
            role: decoded.role,
        };

        next();
    } catch (error) {
        const expired = error.name === "TokenExpiredError";

        return res.status(401).json({
            success: false,
            message: expired
                ? "Your session has expired. Please log in again."
                : "Invalid authentication session.",
        });
    }
}
