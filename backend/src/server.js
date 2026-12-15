import "dotenv/config";
import express from "express";
import cors from "cors";
import db from "./config/db.js";
import nodemailer from "nodemailer";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { validateEnv } from "./utils/validateEnv.js";
import adminAuthRoutes from "./routes/adminAuth.routes.js";
import { verifyAdminOrigin } from "./middleware/verifyAdminOrigin.js";
import { authenticateAdmin } from "./middleware/authenticateAdmin.js";
validateEnv();
const app = express();
const PORT = process.env.PORT || 5000;
app.use(helmet());
const allowedOrigins = new Set(
    [process.env.PUBLIC_ORIGIN, process.env.ADMIN_ORIGIN].filter(Boolean)
);
app.use(
    cors({
        origin(origin, callback) {
            // Postman and other non-browser clients may omit Origin.
            // Admin APIs still require a valid authentication cookie.
            if (!origin || allowedOrigins.has(origin)) {
                return callback(null, true);
            }
            return callback(new Error("Origin not allowed by CORS."));
        },
        credentials: true,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Accept"],
    })
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));
app.use(cookieParser());
// Cookie-based login, session and logout routes.
app.use("/api/admin", adminAuthRoutes);
// Origin check for state-changing admin data requests.
app.use("/api/admin/data", verifyAdminOrigin);
// Health check
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Portfolio API is running"
    });
});
// Profile API
app.get("/api/profile", async (req, res) => {
    try {
        const result = await db.query(
            "SELECT * FROM profile ORDER BY id ASC"
        );
        res.json({ success: true, data: result.rows });
    } catch (error) {
        console.error("Error fetching profile:", error.message);
        res.status(500).json({
            success: false,
            message: "Failed to fetch profile"
        });
    }
});
// Skills API
app.get("/api/skills", async (req, res) => {
    try {
        const result = await db.query(`
            SELECT
                s.id,
                s.category_id,
                s.name,
                s.slug,
                s.proficiency,
                s.is_featured,
                s.is_active,
                s.display_order,
                sc.name AS category_name,
                sc.slug AS category_slug,
                sc.description AS category_description,
                sc.display_order AS category_display_order
            FROM skills s
            INNER JOIN skill_categories sc
                ON s.category_id = sc.id
            WHERE s.is_active = TRUE
              AND sc.is_active = TRUE
            ORDER BY
                sc.display_order ASC,
                s.display_order ASC,
                s.id ASC
        `);
        res.json({
            success: true,
            data: result.rows,
        });
    } catch (error) {
        console.error("Fetch skills error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch skills.",
        });
    }
});
// Projects API
app.get("/api/projects", async (req, res) => {
    try {
        const result = await db.query(`
            SELECT
                p.*,
                COALESCE(
                    (
                        SELECT json_agg(
                            json_build_object(
                                'feature', pf.feature,
                                'display_order', pf.display_order
                            )
                            ORDER BY pf.display_order ASC, pf.id ASC
                        )
                        FROM project_features pf
                        WHERE pf.project_id = p.id
                    ),
                    '[]'::json
                ) AS features,
                COALESCE(
                    (
                        SELECT json_agg(
                            json_build_object(
                                'id', s.id,
                                'name', s.name,
                                'slug', s.slug,
                                'display_order', ps.display_order
                            )
                            ORDER BY ps.display_order ASC, s.name ASC
                        )
                        FROM project_skills ps
                        JOIN skills s ON s.id = ps.skill_id
                        WHERE ps.project_id = p.id
                          AND COALESCE(s.is_active, TRUE) = TRUE
                    ),
                    '[]'::json
                ) AS skills
            FROM projects p
            WHERE COALESCE(p.is_active, TRUE) = TRUE
            ORDER BY p.display_order ASC NULLS LAST, p.id ASC;
        `);
        res.json({
            success: true,
            data: result.rows,
        });
    } catch (error) {
        console.error("GET /api/projects error:", error);
        res.status(500).json({
            success: false,
            message: "Unable to fetch projects.",
        });
    }
});
// Work Experience API
app.get("/api/experience", async (req, res) => {
    try {
        const result = await db.query(`
            SELECT
                we.id,
                we.job_title,
                we.employment_type,
                we.location,
                we.description,
                we.start_date,
                we.end_date,
                we.is_current,
                we.display_order,
                c.name AS company_name,
                c.website_url AS company_website,
                c.logo_url AS company_logo,
                COALESCE(
                    json_agg(
                        er.responsibility
                        ORDER BY er.display_order
                    ) FILTER (WHERE er.id IS NOT NULL),
                    '[]'::json
                ) AS responsibilities
            FROM work_experience we
            LEFT JOIN companies c
                ON c.id = we.company_id
            LEFT JOIN experience_responsibilities er
                ON er.experience_id = we.id
            WHERE we.is_active = TRUE
            GROUP BY we.id, c.id
            ORDER BY we.display_order ASC, we.start_date DESC
        `);
        res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error("Error fetching experience:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch experience data"
        });
    }
});
// GET /api/certificates
app.get("/api/certificates", async (req, res) => {
    try {
        const result = await db.query(`
            SELECT
                id,
                title,
                type,
                issuer,
                credential_id,
                credential_url,
                issue_date,
                expiry_date,
                does_not_expire,
                description,
                is_featured,
                is_active,
                display_order
            FROM certifications
            WHERE is_active = TRUE
            ORDER BY
                is_featured DESC,
                display_order ASC,
                issue_date DESC NULLS LAST,
                id ASC
        `);
        res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error("Error fetching certifications:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch certifications"
        });
    }
});
// GET /api/resume
app.get("/api/resume", async (req, res) => {
    try {
        const result = await db.query(`
            SELECT
                id,
                title,
                file_url,
                file_name,
                version,
                description,
                file_size,
                file_type,
                is_primary,
                is_active,
                created_at,
                updated_at
            FROM resumes
            WHERE is_active = TRUE
            ORDER BY
                is_primary DESC,
                updated_at DESC NULLS LAST,
                id ASC
        `);
        res.json({
            success: true,
            data: result.rows
        });
    } catch (error) {
        console.error("Error fetching resumes:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch resumes"
        });
    }
});
// Social Links API
app.get("/api/social-links", async (req, res) => {
    try {
        const result = await db.query(`
            SELECT
                id,
                platform,
                username,
                url,
                icon,
                display_order,
                is_active
            FROM social_links
            WHERE is_active = TRUE
            ORDER BY display_order ASC, id ASC
        `);
        res.json({
            success: true,
            data: result.rows,
        });
    } catch (error) {
        console.error("Error fetching social links:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch social links",
        });
    }
});
// Companies API
app.get("/api/company", async (req, res) => {
    try {
        const result = await db.query(
            "SELECT * FROM companies ORDER BY id ASC"
        );
        res.json({ success: true, data: result.rows });
    } catch (error) {
        console.error("Error fetching companies:", error.message);
        res.status(500).json({
            success: false,
            message: "Failed to fetch companies"
        });
    }
});
// Contact API
const escapeContactHtml = (value = "") => String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[character]);
const makeContactEmail = ({ eyebrow, title, intro, content, footer }) => `
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeContactHtml(title)}</title></head>
<body style="margin:0;padding:0;background:#f3f5f8;font-family:Arial,Helvetica,sans-serif;color:#202733;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeContactHtml(intro)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f3f5f8;padding:32px 12px;"><tr><td align="center">
<table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;background:#fff;border:1px solid #e4e8ee;border-radius:16px;overflow:hidden;">
<tr><td style="padding:25px 32px;background:#171c24;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td style="color:#f4f6f8;font-size:15px;font-weight:700;">MOHAMMED SHOAIB <span style="color:#e0a526;">/</span> PORTFOLIO</td><td align="right" style="color:#e0a526;font-size:10px;font-weight:700;letter-spacing:1.5px;">${escapeContactHtml(eyebrow)}</td></tr></table></td></tr>
<tr><td style="padding:34px 32px 14px;"><h1 style="margin:0 0 12px;color:#171c24;font-size:27px;line-height:1.25;letter-spacing:-.6px;">${escapeContactHtml(title)}</h1><p style="margin:0;color:#667181;font-size:14px;line-height:1.8;">${escapeContactHtml(intro)}</p></td></tr>
<tr><td style="padding:14px 32px 30px;">${content}</td></tr>
<tr><td style="padding:20px 32px;background:#f8f9fb;border-top:1px solid #e9edf2;color:#778190;font-size:11px;line-height:1.7;">${footer}</td></tr>
</table>
</td></tr></table></body></html>`;
app.post("/api/contact", async (req, res) => {
    try {
        const { name, email, subject, message } = req.body || {};
        if (
            typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100 ||
            typeof email !== "string" || email.trim().length > 254 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            typeof subject !== "string" || subject.trim().length < 3 || subject.trim().length > 160 ||
            typeof message !== "string" || message.trim().length < 10 || message.trim().length > 5000
        ) {
            return res.status(400).json({ success: false, message: "Please provide a valid name, email, subject, and message." });
        }
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.CONTACT_RECEIVER) {
            console.error("Contact email configuration is missing.");
            return res.status(503).json({ success: false, message: "The contact form is not configured yet. Please email directly instead." });
        }
        const cleanName = name.trim();
        const cleanEmail = email.trim();
        const cleanSubject = subject.trim();
        const cleanMessage = message.trim();
        const safeName = escapeContactHtml(cleanName);
        const safeEmail = escapeContactHtml(cleanEmail);
        const safeSubject = escapeContactHtml(cleanSubject);
        const safeMessage = escapeContactHtml(cleanMessage).replace(/\r?\n/g, "<br>");
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
        });
        const ownerContent = `
          <div style="margin:0 0 20px;padding:18px 20px;background:#f8f9fb;border:1px solid #e8ecf1;border-radius:12px;">
            <p style="margin:0 0 7px;color:#929baa;font-size:10px;font-weight:700;letter-spacing:1.2px;">SENDER</p>
            <p style="margin:0;color:#202733;font-size:16px;font-weight:700;">${safeName}</p>
            <p style="margin:6px 0 0;font-size:13px;"><a href="mailto:${safeEmail}" style="color:#a36d00;text-decoration:none;">${safeEmail}</a></p>
          </div>
          <p style="margin:0 0 8px;color:#8993a1;font-size:10px;font-weight:700;letter-spacing:1.2px;">SUBJECT</p>
          <p style="margin:0 0 22px;color:#202733;font-size:15px;font-weight:700;">${safeSubject}</p>
          <p style="margin:0 0 8px;color:#8993a1;font-size:10px;font-weight:700;letter-spacing:1.2px;">MESSAGE</p>
          <div style="padding:18px 20px;background:#fffaf0;border-left:3px solid #e0a526;border-radius:0 10px 10px 0;color:#303946;font-size:14px;line-height:1.85;overflow-wrap:anywhere;">${safeMessage}</div>
          <p style="margin:24px 0 0;"><a href="mailto:${safeEmail}?subject=${encodeURIComponent(`Re: ${cleanSubject}`)}" style="display:inline-block;padding:12px 18px;border-radius:8px;background:#e0a526;color:#171c24;text-decoration:none;font-size:13px;font-weight:700;">Reply to ${safeName}</a></p>`;
        await transporter.sendMail({
            from: { name: "Portfolio Contact", address: process.env.EMAIL_USER },
            to: process.env.CONTACT_RECEIVER,
            replyTo: { name: cleanName, address: cleanEmail },
            subject: `[Portfolio Contact] ${cleanSubject}`,
            text: `New message from your portfolio contact form\n\nName: ${cleanName}\nEmail: ${cleanEmail}\nSubject: ${cleanSubject}\n\nMessage:\n${cleanMessage}\n\nReply directly to this email to respond to ${cleanName}.`,
            html: makeContactEmail({
                eyebrow: "NEW MESSAGE",
                title: "You've received a new message.",
                intro: `${cleanName} sent a message through your portfolio contact form.`,
                content: ownerContent,
                footer: "You received this message because someone contacted you through your portfolio. Reply directly to this email to reach the sender.",
            }),
        });
        // Acknowledge the sender with a matching branded HTML email.
        const acknowledgementContent = `
          <div style="padding:20px;background:#f8f9fb;border:1px solid #e8ecf1;border-radius:12px;">
            <p style="margin:0 0 8px;color:#8993a1;font-size:10px;font-weight:700;letter-spacing:1.2px;">YOUR MESSAGE</p>
            <p style="margin:0 0 10px;color:#202733;font-size:14px;font-weight:700;">${safeSubject}</p>
            <div style="color:#667181;font-size:13px;line-height:1.8;overflow-wrap:anywhere;">${safeMessage}</div>
          </div>
          <p style="margin:22px 0 0;color:#667181;font-size:13px;line-height:1.85;">Thanks for taking the time to reach out. Your message has been delivered, and I'll get back to you as soon as I can.</p>
          <p style="margin:20px 0 0;color:#202733;font-size:13px;font-weight:700;">Best regards,<br><span style="color:#a36d00;">Mohammed Shoaib</span><br><span style="color:#778190;font-size:12px;font-weight:400;">Full-Stack Web Developer</span></p>`;
        await transporter.sendMail({
            from: { name: "Mohammed Shoaib | Portfolio", address: process.env.EMAIL_USER },
            to: cleanEmail,
            replyTo: { name: "Mohammed Shoaib", address: process.env.CONTACT_RECEIVER },
            subject: `Thanks for reaching out — ${cleanSubject}`,
            text: `Hi ${cleanName},\n\nThanks for contacting me through my portfolio. I've received your message about "${cleanSubject}" and will get back to you as soon as I can.\n\nYour message:\n${cleanMessage}\n\nBest regards,\nMohammed Shoaib\nFull-Stack Web Developer`,
            html: makeContactEmail({
                eyebrow: "MESSAGE RECEIVED",
                title: `Thanks for reaching out, ${cleanName}.`,
                intro: "This is a quick confirmation that your message has safely reached my inbox.",
                content: acknowledgementContent,
                footer: "Mohammed Shoaib · Full-Stack Web Developer",
            }),
        });
        return res.json({ success: true, message: "Message sent successfully. Thanks for reaching out — I'll get back to you soon." });
    } catch (error) {
        console.error("Contact form email error:", error.message);
        return res.status(500).json({ success: false, message: "Unable to send your message right now. Please try again or email directly." });
    }
});
// ------------------------------
/* Admin Dashboard: Fetch all table data */

app.get("/api/admin/dashboard", authenticateAdmin, async (req, res) => {
    try {
        const [
            certifications,
            companies,
            experienceResponsibilities,
            profile,
            projectFeatures,
            projects,
            skillCategories,
            skills,
            socialLinks,
            workExperience
        ] = await Promise.all([
            db.query("SELECT * FROM certifications ORDER BY id ASC"),
            db.query("SELECT * FROM companies ORDER BY id ASC"),
            db.query("SELECT * FROM experience_responsibilities ORDER BY id ASC"),
            db.query("SELECT * FROM profile ORDER BY id ASC"),
            db.query("SELECT * FROM project_features ORDER BY id ASC"),
            db.query("SELECT * FROM projects ORDER BY id ASC"),
            db.query("SELECT * FROM skill_categories ORDER BY id ASC"),
            db.query("SELECT * FROM skills ORDER BY id ASC"),
            db.query("SELECT * FROM social_links ORDER BY id ASC"),
            db.query("SELECT * FROM work_experience ORDER BY id ASC")
        ]);
        res.status(200).json({
            success: true,
            message: "Admin dashboard data fetched successfully",
            data: {
                certifications: certifications.rows,
                companies: companies.rows,
                experience_responsibilities: experienceResponsibilities.rows,
                profile: profile.rows,
                project_features: projectFeatures.rows,
                projects: projects.rows,
                skill_categories: skillCategories.rows,
                skills: skills.rows,
                social_links: socialLinks.rows,
                work_experience: workExperience.rows
            }
        });
    } catch (error) {
        console.error("Dashboard error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard data"
        });
    }
});

app.get(
    "/api/admin/dashboard/stats",
    authenticateAdmin,
    async (req, res) => {
        try {
            const queries = await Promise.all([
                db.query("SELECT COUNT(*) FROM projects"),
                db.query("SELECT COUNT(*) FROM skills"),
                db.query("SELECT COUNT(*) FROM certifications"),
                db.query("SELECT COUNT(*) FROM work_experience"),
                db.query("SELECT COUNT(*) FROM companies"),
                db.query("SELECT COUNT(*) FROM social_links"),
            ]);

            res.json({
                success: true,
                data: {
                    projects: Number(queries[0].rows[0].count),
                    skills: Number(queries[1].rows[0].count),
                    certifications: Number(queries[2].rows[0].count),
                    experience: Number(queries[3].rows[0].count),
                    companies: Number(queries[4].rows[0].count),
                    socialLinks: Number(queries[5].rows[0].count),
                },
            });
        } catch (error) {
            console.error("Dashboard statistics error:", error);

            res.status(500).json({
                success: false,
                message: "Failed to fetch dashboard statistics",
            });
        }
    }
);
/* Tables CRUD - Admin Only */
const ADMIN_TABLES = new Set([
    "certifications",
    "companies",
    "experience_responsibilities",
    "profile",
    "project_features",
    "projects",
    "skill_categories",
    "skills",
    "social_links",
    "work_experience"
]);
// Get the approved columns for a table.
async function getTableColumns(table) {
    const result = await db.query(
        `SELECT column_name, is_generated, is_identity
         FROM information_schema.columns
         WHERE table_schema = 'public'
           AND table_name = $1
         ORDER BY ordinal_position`,
        [table]
    );
    return result.rows;
}
// Validate the requested table and retrieve its columns.
async function getTableInfo(table) {
    if (!ADMIN_TABLES.has(table)) {
        return null;
    }
    const columns = await getTableColumns(table);
    if (!columns.length) {
        return null;
    }
    const idColumn = columns.find(
        column => column.column_name === "id"
    );
    if (!idColumn) {
        return null;
    }
    return {
        columns,
        writableColumns: columns
            .filter(column =>
                column.column_name !== "id" &&
                column.is_generated === "NEVER" &&
                column.is_identity !== "YES"
            )
            .map(column => column.column_name)
    };
}
// GET all records.
app.get(
    "/api/admin/data/:table",
    authenticateAdmin,
    async (req, res) => {
        try {
            const info = await getTableInfo(req.params.table);
            if (!info) {
                return res.status(404).json({
                    success: false,
                    message: "Table not found or unsupported"
                });
            }
            const result = await db.query(
                `SELECT * FROM "${req.params.table}" ORDER BY id ASC`
            );
            res.json({
                success: true,
                data: result.rows
            });
        } catch (error) {
            console.error("Fetch records error:", error);
            res.status(500).json({
                success: false,
                message: "Failed to fetch records"
            });
        }
    }
);
// GET one record.
app.get(
    "/api/admin/data/:table/:id",
    authenticateAdmin,
    async (req, res) => {
        try {
            const { table } = req.params;
            const id = Number(req.params.id);
            const info = await getTableInfo(table);
            if (!info) {
                return res.status(404).json({
                    success: false,
                    message: "Table not found or unsupported"
                });
            }
            if (!Number.isSafeInteger(id) || id < 1) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid record ID"
                });
            }
            const result = await db.query(
                `SELECT * FROM "${table}" WHERE id = $1`,
                [id]
            );
            if (!result.rows.length) {
                return res.status(404).json({
                    success: false,
                    message: "Record not found"
                });
            }
            res.json({
                success: true,
                data: result.rows[0]
            });
        } catch (error) {
            console.error("Fetch record error:", error);
            res.status(500).json({
                success: false,
                message: "Failed to fetch record"
            });
        }
    }
);
// POST create a record.
app.post(
    "/api/admin/data/:table",
    authenticateAdmin,
    async (req, res) => {
        try {
            const { table } = req.params;
            const info = await getTableInfo(table);
            if (!info) {
                return res.status(404).json({
                    success: false,
                    message: "Table not found or unsupported"
                });
            }
            if (
                !req.body ||
                typeof req.body !== "object" ||
                Array.isArray(req.body)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "A JSON object is required"
                });
            }
            const entries = Object.entries(req.body);
            if (!entries.length) {
                return res.status(400).json({
                    success: false,
                    message: "Provide at least one field"
                });
            }
            const invalid = entries.find(
                ([key]) => !info.writableColumns.includes(key)
            );
            if (invalid) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid or non-writable field: ${invalid[0]}`
                });
            }
            const fields = entries.map(([key]) => key);
            const values = entries.map(([, value]) => value);
            const placeholders = values.map(
                (_, index) => `$${index + 1}`
            );
            const result = await db.query(
                `INSERT INTO "${table}" (${fields.map(
                    field => `"${field}"`
                ).join(", ")})
                 VALUES (${placeholders.join(", ")})
                 RETURNING *`,
                values
            );
            res.status(201).json({
                success: true,
                message: "Record created successfully",
                data: result.rows[0]
            });
        } catch (error) {
            console.error("Create record error:", error);
            if (
                ["23502", "23503", "23505", "23514", "22P02", "22007"]
                    .includes(error.code)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid data or database constraint violation"
                });
            }
            res.status(500).json({
                success: false,
                message: "Failed to create record"
            });
        }
    }
);
// PATCH update only the fields supplied.
app.patch(
    "/api/admin/data/:table/:id",
    authenticateAdmin,
    async (req, res) => {
        try {
            const { table } = req.params;
            const id = Number(req.params.id);
            const info = await getTableInfo(table);
            if (!info) {
                return res.status(404).json({
                    success: false,
                    message: "Table not found or unsupported"
                });
            }
            if (!Number.isSafeInteger(id) || id < 1) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid record ID"
                });
            }
            if (
                !req.body ||
                typeof req.body !== "object" ||
                Array.isArray(req.body)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "A JSON object is required"
                });
            }
            const entries = Object.entries(req.body);
            if (!entries.length) {
                return res.status(400).json({
                    success: false,
                    message: "Provide at least one field to update"
                });
            }
            const invalid = entries.find(
                ([key]) => !info.writableColumns.includes(key)
            );
            if (invalid) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid or non-writable field: ${invalid[0]}`
                });
            }
            const values = entries.map(([, value]) => value);
            values.push(id);
            const assignments = entries.map(
                ([key], index) => `"${key}" = $${index + 1}`
            );
            const result = await db.query(
                `UPDATE "${table}"
                 SET ${assignments.join(", ")}
                 WHERE id = $${values.length}
                 RETURNING *`,
                values
            );
            if (!result.rows.length) {
                return res.status(404).json({
                    success: false,
                    message: "Record not found"
                });
            }
            res.json({
                success: true,
                message: "Record updated successfully",
                data: result.rows[0]
            });
        } catch (error) {
            console.error("Update record error:", error);
            if (
                ["23502", "23503", "23505", "23514", "22P02", "22007"]
                    .includes(error.code)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid data or database constraint violation"
                });
            }
            res.status(500).json({
                success: false,
                message: "Failed to update record"
            });
        }
    }
);
// DELETE a record.
app.delete(
    "/api/admin/data/:table/:id",
    authenticateAdmin,
    async (req, res) => {
        try {
            const { table } = req.params;
            const id = Number(req.params.id);
            const info = await getTableInfo(table);
            if (!info) {
                return res.status(404).json({
                    success: false,
                    message: "Table not found or unsupported"
                });
            }
            if (!Number.isSafeInteger(id) || id < 1) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid record ID"
                });
            }
            const result = await db.query(
                `DELETE FROM "${table}"
                 WHERE id = $1
                 RETURNING *`,
                [id]
            );
            if (!result.rows.length) {
                return res.status(404).json({
                    success: false,
                    message: "Record not found"
                });
            }
            res.json({
                success: true,
                message: "Record deleted successfully",
                data: result.rows[0]
            });
        } catch (error) {
            console.error("Delete record error:", error);
            if (error.code === "23503") {
                return res.status(409).json({
                    success: false,
                    message: "Record cannot be deleted because related records exist"
                });
            }
            res.status(500).json({
                success: false,
                message: "Failed to delete record"
            });
        }
    }
);
// Central error handler (must be before the 404 handler).
app.use((error, req, res, next) => {
    console.error("Server error:", error.message);
    if (res.headersSent) {
        return next(error);
    }
    if (error.message === "Origin not allowed by CORS.") {
        return res.status(403).json({
            success: false,
            message: "Origin not allowed.",
        });
    }
    return res.status(500).json({
        success: false,
        message: "Internal server error.",
    });
});
// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});
// Start server
const HOST = process.env.HOST || "127.0.0.1";

app.listen(PORT, HOST, () => {
    console.log(`Server running on http://${HOST}:${PORT}`);
});