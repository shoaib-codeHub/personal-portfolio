
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export function verifyAdminOrigin(req, res, next) {
    if (SAFE_METHODS.has(req.method)) {
        return next();
    }

    const origin = req.get("Origin");
    const allowedOrigin = process.env.ADMIN_ORIGIN;

    if (!origin || origin !== allowedOrigin) {
        return res.status(403).json({
            success: false,
            message: "Request origin is not allowed.",
        });
    }

    next();
}
