
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
    SiHtml5,
    SiJavascript,
    SiReact,
    SiNodedotjs,
    SiExpress,
    SiPostgresql,
    SiMysql,
    SiEjs,
    SiGit,
    SiGithub,
    SiVercel,
    SiCplusplus,
} from "react-icons/si";

import {
    FiCode,
    FiDatabase,
    FiLayers,
    FiServer,
    FiTool,
    FiTerminal,
    FiSearch,
    FiArrowUpRight,
    FiRefreshCw,
} from "react-icons/fi";

import { TbApi } from "react-icons/tb";
import "./Skill.css";

const API_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const iconMap = {
    html: SiHtml5,
    css: FiCode,
    javascript: SiJavascript,
    "javascript-language": SiJavascript,
    react: SiReact,
    "react-router": SiReact,
    nodejs: SiNodedotjs,
    expressjs: SiExpress,
    "rest-api": TbApi,
    postgresql: SiPostgresql,
    mysql: SiMysql,
    ejs: SiEjs,
    git: SiGit,
    github: SiGithub,
    vercel: SiVercel,
    cpp: SiCplusplus,
    sql: FiDatabase,
};

const categoryIcons = {
    frontend: FiLayers,
    backend: FiServer,
    database: FiDatabase,
    "programming-languages": FiTerminal,
    tools: FiTool,
    devops: FiCode,
};

function getSkillIcon(skill) {
    const key = (skill.slug || skill.name || "").toLowerCase();
    return iconMap[key] || FiCode;
}

function getCategoryIcon(slug) {
    return categoryIcons[slug] || FiLayers;
}

function Skill() {
    const [skills, setSkills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeCategory, setActiveCategory] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [showAllSkills, setShowAllSkills] = useState(false);

    useEffect(() => {
        const controller = new AbortController();

        async function fetchSkills() {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(`${API_URL}/api/skills`, {
                    headers: { Accept: "application/json" },
                    signal: controller.signal,
                });

                const contentType =
                    response.headers.get("content-type") || "";

                if (!contentType.includes("application/json")) {
                    throw new Error(
                        "The skills API did not return JSON. Check your backend URL."
                    );
                }

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Unable to load skills."
                    );
                }

                const activeSkills = Array.isArray(result.data)
                    ? result.data.filter(
                          (skill) => skill.is_active !== false
                      )
                    : [];

                setSkills(activeSkills);
            } catch (err) {
                if (err.name !== "AbortError") {
                    console.error("Skills fetch error:", err);
                    setError(
                        err.message ||
                            "Could not load skills. Please try again."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchSkills();

        return () => controller.abort();
    }, []);

    const categories = useMemo(() => {
        const categoryMap = new Map();

        skills.forEach((skill) => {
            const slug = skill.category_slug || "other";

            if (!categoryMap.has(slug)) {
                categoryMap.set(slug, {
                    slug,
                    name:
                        skill.category_name ||
                        slug
                            .split("-")
                            .map(
                                (word) =>
                                    word.charAt(0).toUpperCase() +
                                    word.slice(1)
                            )
                            .join(" "),
                    description: skill.category_description || "",
                    displayOrder: Number(
                        skill.category_display_order ?? 999
                    ),
                    skills: [],
                });
            }

            categoryMap.get(slug).skills.push(skill);
        });

        return Array.from(categoryMap.values())
            .map((category) => ({
                ...category,
                skills: category.skills.sort(
                    (a, b) =>
                        Number(a.display_order ?? 999) -
                        Number(b.display_order ?? 999)
                ),
            }))
            .sort((a, b) => a.displayOrder - b.displayOrder);
    }, [skills]);

    const filteredCategories = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();

        return categories
            .filter(
                (category) =>
                    activeCategory === "all" ||
                    category.slug === activeCategory
            )
            .map((category) => ({
                ...category,
                skills: category.skills.filter((skill) => {
                    const matchesSearch =
                        !query ||
                        skill.name?.toLowerCase().includes(query) ||
                        skill.slug?.toLowerCase().includes(query);

                    const matchesFeatured =
                        showAllSkills || skill.is_featured === true;

                    return matchesSearch && matchesFeatured;
                }),
            }))
            .filter((category) => category.skills.length > 0);
    }, [categories, activeCategory, searchTerm, showAllSkills]);

    const totalSkills = skills.length;

    const featuredCount = skills.filter(
        (skill) => skill.is_featured === true
    ).length;

    const visibleCount = filteredCategories.reduce(
        (count, category) => count + category.skills.length,
        0
    );

    return (
        <div className="skills-page">
            <section className="skills-hero">
                <div className="skills-hero-grid" aria-hidden="true" />

                <div className="skills-hero-content">
                    <p className="skills-eyebrow">
                        <span className="skills-eyebrow-line" />
                        My technical toolkit
                    </p>

                    <h1>
                        Skills that turn
                        <br />
                        <span>ideas into reality.</span>
                    </h1>

                    <p className="skills-hero-description">
                        The technologies, tools, and concepts I use to build
                        responsive interfaces, reliable backends, and practical
                        web applications.
                    </p>

                    <div className="skills-hero-actions">
                        <a
                            className="skills-primary-button"
                            href="#skills-list"
                        >
                            Explore my skills
                            <FiArrowUpRight aria-hidden="true" />
                        </a>

                        <Link
                            className="skills-secondary-button"
                            to="/projects"
                        >
                            View my projects
                            <FiArrowUpRight aria-hidden="true" />
                        </Link>
                    </div>
                </div>

                <div
                    className="skills-overview"
                    aria-label="Skills overview"
                >
                    <div className="skills-overview-icon">
                        <FiCode aria-hidden="true" />
                    </div>

                    <p className="skills-overview-label">My toolkit</p>

                    <div className="skills-stat-grid">
                        <div className="skills-stat">
                            <strong>{loading ? "—" : totalSkills}</strong>
                            <span>Technologies</span>
                        </div>

                        <div className="skills-stat">
                            <strong>
                                {loading ? "—" : categories.length}
                            </strong>
                            <span>Categories</span>
                        </div>

                        <div className="skills-stat">
                            <strong>
                                {loading ? "—" : featuredCount}
                            </strong>
                            <span>Featured skills</span>
                        </div>
                    </div>

                    <div className="skills-overview-footer">
                        <span className="skills-status-dot" />
                        Continuously learning and improving
                    </div>
                </div>
            </section>

            <section className="skills-main" id="skills-list">
                <div className="skills-section-heading">
                    <div>
                        <p className="skills-eyebrow">
                            Explore the toolkit
                        </p>
                        <h2>Technical expertise</h2>
                        <p>
                            Browse by category or search for a specific
                            technology.
                        </p>
                    </div>
                </div>

                <div className="skills-controls">
                    <div
                        className="skills-category-filters"
                        role="group"
                        aria-label="Filter skills by category"
                    >
                        <button
                            type="button"
                            className={
                                activeCategory === "all"
                                    ? "skills-filter active"
                                    : "skills-filter"
                            }
                            onClick={() => setActiveCategory("all")}
                            aria-pressed={activeCategory === "all"}
                        >
                            All skills
                        </button>

                        {categories.map((category) => {
                            const CategoryIcon = getCategoryIcon(
                                category.slug
                            );

                            return (
                                <button
                                    type="button"
                                    key={category.slug}
                                    className={
                                        activeCategory === category.slug
                                            ? "skills-filter active"
                                            : "skills-filter"
                                    }
                                    onClick={() =>
                                        setActiveCategory(category.slug)
                                    }
                                    aria-pressed={
                                        activeCategory === category.slug
                                    }
                                >
                                    <CategoryIcon aria-hidden="true" />
                                    {category.name}
                                </button>
                            );
                        })}
                    </div>

                    <label className="skills-search">
                        <FiSearch aria-hidden="true" />
                        <input
                            type="search"
                            placeholder="Search technologies..."
                            value={searchTerm}
                            onChange={(event) =>
                                setSearchTerm(event.target.value)
                            }
                            aria-label="Search technologies"
                        />
                    </label>
                </div>

                <div className="skills-display-options">
                    <p>
                        {loading
                            ? "Loading your toolkit..."
                            : `Showing ${visibleCount} technologies`}
                    </p>

                    <label className="skills-featured-toggle">
                        <input
                            type="checkbox"
                            checked={showAllSkills}
                            onChange={(event) =>
                                setShowAllSkills(event.target.checked)
                            }
                        />
                        <span>Show all skills</span>
                    </label>
                </div>

                {loading && (
                    <div className="skills-state" role="status">
                        <span className="skills-spinner" />
                        <p>Loading skills from your database...</p>
                    </div>
                )}

                {!loading && error && (
                    <div
                        className="skills-state skills-state-error"
                        role="alert"
                    >
                        <FiDatabase aria-hidden="true" />
                        <h3>Unable to load your skills</h3>
                        <p>{error}</p>
                        <button
                            type="button"
                            className="skills-retry-button"
                            onClick={() => window.location.reload()}
                        >
                            <FiRefreshCw aria-hidden="true" />
                            Try again
                        </button>
                    </div>
                )}

                {!loading &&
                    !error &&
                    filteredCategories.length === 0 && (
                        <div className="skills-state">
                            <FiSearch aria-hidden="true" />
                            <h3>No matching skills found</h3>
                            <p>
                                Try another search term or choose a different
                                category.
                            </p>
                            <button
                                type="button"
                                className="skills-retry-button"
                                onClick={() => {
                                    setSearchTerm("");
                                    setActiveCategory("all");
                                    setShowAllSkills(true);
                                }}
                            >
                                Clear filters
                            </button>
                        </div>
                    )}

                {!loading && !error && (
                    <div className="skills-category-list">
                        {filteredCategories.map(
                            (category, categoryIndex) => {
                                const CategoryIcon = getCategoryIcon(
                                    category.slug
                                );

                                return (
                                    <section
                                        className="skills-category"
                                        key={category.slug}
                                        aria-labelledby={`skills-${category.slug}`}
                                        style={{
                                            "--category-index": categoryIndex,
                                        }}
                                    >
                                        <div className="skills-category-heading">
                                            <div className="skills-category-symbol">
                                                <CategoryIcon aria-hidden="true" />
                                            </div>

                                            <div>
                                                <h3
                                                    id={`skills-${category.slug}`}
                                                >
                                                    {category.name}
                                                </h3>

                                                {category.description && (
                                                    <p>
                                                        {category.description}
                                                    </p>
                                                )}
                                            </div>

                                            <span className="skills-category-count">
                                                {category.skills.length}{" "}
                                                {category.skills.length === 1
                                                    ? "skill"
                                                    : "skills"}
                                            </span>
                                        </div>

                                        <div className="skills-card-grid">
                                            {category.skills.map((skill) => {
                                                const SkillIcon =
                                                    getSkillIcon(skill);

                                                const proficiency = Number(
                                                    skill.proficiency
                                                );

                                                const validProficiency =
                                                    skill.proficiency !==
                                                        null &&
                                                    skill.proficiency !==
                                                        undefined &&
                                                    skill.proficiency !== "" &&
                                                    Number.isFinite(
                                                        proficiency
                                                    ) &&
                                                    proficiency >= 0 &&
                                                    proficiency <= 100;

                                                const iconSrc =
                                                    skill.icon_url ||
                                                    (skill.icon &&
                                                    /^https?:\/\//i.test(
                                                        skill.icon
                                                    )
                                                        ? skill.icon
                                                        : null);

                                                const hasYears =
                                                    skill.years_of_experience !==
                                                        null &&
                                                    skill.years_of_experience !==
                                                        undefined &&
                                                    skill.years_of_experience !==
                                                        "";

                                                return (
                                                    <article
                                                        className="skill-detail-card"
                                                        key={
                                                            skill.id ??
                                                            skill.slug ??
                                                            skill.name
                                                        }
                                                    >
                                                        <div className="skill-card-top">
                                                            <div className="skill-icon-box">
                                                                {iconSrc ? (
                                                                    <img
                                                                        src={iconSrc}
                                                                        alt=""
                                                                        loading="lazy"
                                                                        onError={(
                                                                            event
                                                                        ) => {
                                                                            event.currentTarget.style.display =
                                                                                "none";
                                                                        }}
                                                                    />
                                                                ) : (
                                                                    <SkillIcon
                                                                        aria-hidden="true"
                                                                    />
                                                                )}
                                                            </div>

                                                            {skill.is_featured && (
                                                                <span className="skill-featured-badge">
                                                                    Featured
                                                                </span>
                                                            )}
                                                        </div>

                                                        <h4>{skill.name}</h4>

                                                        <p className="skill-card-category">
                                                            {category.name}
                                                        </p>

                                                        {validProficiency && (
                                                            <div className="skill-proficiency">
                                                                <div className="skill-proficiency-label">
                                                                    <span>
                                                                        Proficiency
                                                                    </span>
                                                                    <strong>
                                                                        {
                                                                            proficiency
                                                                        }
                                                                        %
                                                                    </strong>
                                                                </div>

                                                                <div
                                                                    className="skill-progress-track"
                                                                    role="progressbar"
                                                                    aria-label={`${skill.name} proficiency`}
                                                                    aria-valuemin={
                                                                        0
                                                                    }
                                                                    aria-valuemax={
                                                                        100
                                                                    }
                                                                    aria-valuenow={
                                                                        proficiency
                                                                    }
                                                                >
                                                                    <span
                                                                        className="skill-progress-fill"
                                                                        style={{
                                                                            "--skill-level": `${proficiency}%`,
                                                                        }}
                                                                    />
                                                                </div>
                                                            </div>
                                                        )}

                                                        {hasYears && (
                                                            <p className="skill-years">
                                                                {
                                                                    skill.years_of_experience
                                                                }{" "}
                                                                {Number(
                                                                    skill.years_of_experience
                                                                ) === 1
                                                                    ? "year"
                                                                    : "years"}{" "}
                                                                of experience
                                                            </p>
                                                        )}
                                                    </article>
                                                );
                                            })}
                                        </div>
                                    </section>
                                );
                            }
                        )}
                    </div>
                )}
            </section>

            <section className="skills-cta">
                <div className="skills-cta-content">
                    <p className="skills-eyebrow">
                        Always moving forward
                    </p>

                    <h2>
                        Building today.
                        <br />
                        <span>Learning for tomorrow.</span>
                    </h2>

                    <p>
                        I keep improving my skills by building projects,
                        exploring better approaches, and solving real-world
                        development challenges.
                    </p>

                    <Link
                        className="skills-primary-button"
                        to="/contact"
                    >
                        Let's connect
                        <FiArrowUpRight aria-hidden="true" />
                    </Link>
                </div>

                <div
                    className="skills-cta-decoration"
                    aria-hidden="true"
                >
                    <FiCode />
                </div>
            </section>
        </div>
    );
}

export default Skill;
