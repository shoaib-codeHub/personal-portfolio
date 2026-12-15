
export function validateEnv() {
    const requiredVariables = [
        "ADMIN_EMAIL",
        "ADMIN_PASSWORD_HASH",
        "JWT_SECRET",
        "ADMIN_ORIGIN",
    ];

    const missing = requiredVariables.filter(
        (key) => !process.env[key]?.trim()
    );

    if (missing.length > 0) {
        throw new Error(
            `Missing required environment variables: ${missing.join(", ")}`
        );
    }

    if (process.env.JWT_SECRET.length < 64) {
        throw new Error(
            "JWT_SECRET must contain at least 64 characters."
        );
    }

    if (
        !/^\$2[aby]\$\d{2}\$/.test(
            process.env.ADMIN_PASSWORD_HASH
        )
    ) {
        throw new Error(
            "ADMIN_PASSWORD_HASH must be a valid bcrypt hash."
        );
    }

    let adminOrigin;

    try {
        adminOrigin = new URL(process.env.ADMIN_ORIGIN);
    } catch {
        throw new Error("ADMIN_ORIGIN must be a valid URL.");
    }

    if (
        process.env.NODE_ENV === "production" &&
        adminOrigin.protocol !== "https:"
    ) {
        throw new Error(
            "ADMIN_ORIGIN must use HTTPS in production."
        );
    }

    if (!["development", "production", "test"].includes(
        process.env.NODE_ENV || "development"
    )) {
        throw new Error("Invalid NODE_ENV value.");
    }

    if (!process.env.JWT_EXPIRES_IN) {
        process.env.JWT_EXPIRES_IN = "15m";
    }
}
