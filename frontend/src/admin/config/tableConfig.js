
const tableDefinitions = {
    profile: {
        title: "Profile",
        table: "profile",
        fields: [
            { name: "full_name", label: "Full Name", type: "text", required: true },
            { name: "professional_title", label: "Professional Title", type: "text" },
            { name: "headline", label: "Headline", type: "text" },
            { name: "bio", label: "Bio", type: "textarea" },
            { name: "short_bio", label: "Short Bio", type: "textarea" },
            { name: "profile_image_url", label: "Profile Image URL", type: "url" },
            { name: "email", label: "Email", type: "email" },
            { name: "phone", label: "Phone", type: "text" },
            { name: "location", label: "Location", type: "text" },
            { name: "available_for_work", label: "Available for Work", type: "boolean" },
        ],
    },

    skills: {
        title: "Skills",
        table: "skills",
        fields: [
            { name: "category_id", label: "Category ID", type: "number", required: true },
            { name: "name", label: "Skill Name", type: "text", required: true },
            { name: "slug", label: "Slug", type: "text", required: true },
            { name: "icon", label: "Icon", type: "text" },
            { name: "icon_url", label: "Icon URL", type: "url" },
            { name: "proficiency", label: "Proficiency", type: "number" },
            { name: "years_of_experience", label: "Years of Experience", type: "number" },
            { name: "is_featured", label: "Featured", type: "boolean" },
            { name: "is_active", label: "Active", type: "boolean" },
            { name: "display_order", label: "Display Order", type: "number" },
        ],
    },

    skill_categories: {
        title: "Skill Categories",
        table: "skill_categories",
        fields: [
            { name: "name", label: "Category Name", type: "text", required: true },
            { name: "slug", label: "Slug", type: "text", required: true },
            { name: "description", label: "Description", type: "textarea" },
            { name: "display_order", label: "Display Order", type: "number" },
            { name: "is_active", label: "Active", type: "boolean" },
        ],
    },

    projects: {
        title: "Projects",
        table: "projects",
        fields: [
            { name: "title", label: "Project Title", type: "text", required: true },
            { name: "slug", label: "Slug", type: "text", required: true },
            { name: "short_description", label: "Short Description", type: "textarea" },
            { name: "description", label: "Description", type: "textarea" },
            { name: "image_url", label: "Image URL", type: "url" },
            { name: "github_url", label: "GitHub URL", type: "url" },
            { name: "live_url", label: "Live URL", type: "url" },
            { name: "project_type", label: "Project Type", type: "text" },
            { name: "status", label: "Status", type: "text" },
            { name: "start_date", label: "Start Date", type: "date" },
            { name: "end_date", label: "End Date", type: "date" },
            { name: "featured", label: "Featured", type: "boolean" },
            { name: "is_active", label: "Active", type: "boolean" },
            { name: "display_order", label: "Display Order", type: "number" },
        ],
    },

    project_features: {
        title: "Project Features",
        table: "project_features",
        fields: [
            { name: "project_id", label: "Project ID", type: "number", required: true },
            { name: "feature", label: "Feature", type: "textarea", required: true },
            { name: "display_order", label: "Display Order", type: "number" },
        ],
    },

    work_experience: {
        title: "Work Experience",
        table: "work_experience",
        fields: [
            { name: "company_id", label: "Company ID", type: "number", required: true },
            { name: "job_title", label: "Job Title", type: "text", required: true },
            { name: "employment_type", label: "Employment Type", type: "text" },
            { name: "location", label: "Location", type: "text" },
            { name: "description", label: "Description", type: "textarea" },
            { name: "start_date", label: "Start Date", type: "date", required: true },
            { name: "end_date", label: "End Date", type: "date" },
            { name: "is_current", label: "Currently Working", type: "boolean" },
            { name: "display_order", label: "Display Order", type: "number" },
            { name: "is_active", label: "Active", type: "boolean" },
        ],
    },

    experience_responsibilities: {
        title: "Experience Responsibilities",
        table: "experience_responsibilities",
        fields: [
            { name: "experience_id", label: "Experience ID", type: "number", required: true },
            { name: "responsibility", label: "Responsibility", type: "textarea", required: true },
            { name: "display_order", label: "Display Order", type: "number" },
        ],
    },

    companies: {
        title: "Companies",
        table: "companies",
        fields: [
            { name: "name", label: "Company Name", type: "text", required: true },
            { name: "slug", label: "Slug", type: "text", required: true },
            { name: "logo_url", label: "Logo URL", type: "url" },
            { name: "website_url", label: "Website URL", type: "url" },
            { name: "description", label: "Description", type: "textarea" },
            { name: "location", label: "Location", type: "text" },
        ],
    },

    certifications: {
        title: "Certifications",
        table: "certifications",
        fields: [
            { name: "title", label: "Title", type: "text", required: true },
            { name: "type", label: "Type", type: "text", required: true },
            { name: "issuer", label: "Issuer", type: "text", required: true },
            { name: "credential_id", label: "Credential ID", type: "text" },
            { name: "credential_url", label: "Credential URL", type: "url" },
            { name: "issue_date", label: "Issue Date", type: "date" },
            { name: "expiry_date", label: "Expiry Date", type: "date" },
            { name: "does_not_expire", label: "Does Not Expire", type: "boolean" },
            { name: "description", label: "Description", type: "textarea" },
            { name: "image_url", label: "Image URL", type: "url" },
            { name: "display_order", label: "Display Order", type: "number" },
            { name: "is_featured", label: "Featured", type: "boolean" },
            { name: "is_active", label: "Active", type: "boolean" },
        ],
    },

    social_links: {
        title: "Social Links",
        table: "social_links",
        fields: [
            { name: "platform", label: "Platform", type: "text", required: true },
            { name: "username", label: "Username", type: "text" },
            { name: "url", label: "URL", type: "url", required: true },
            { name: "icon", label: "Icon", type: "text" },
            { name: "display_order", label: "Display Order", type: "number" },
            { name: "is_active", label: "Active", type: "boolean" },
        ],
    },
};

// Friendly admin URLs mapped to real database tables.
export const routeTableMap = {
    profile: "profile",
    skills: "skills",
    "skill-categories": "skill_categories",
    projects: "projects",
    "project-features": "project_features",
    experience: "work_experience",
    responsibilities: "experience_responsibilities",
    companies: "companies",
    certifications: "certifications",
    "social-links": "social_links",
};

export const tableConfig = Object.fromEntries(
    Object.entries(routeTableMap).map(([route, table]) => [
        route,
        {
            ...tableDefinitions[table],
            endpoint: table,
            primaryKey: "id",
        },
    ])
);

export { tableDefinitions };
