import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
    FiArrowUpRight,
    FiExternalLink,
    FiGithub,
    FiLayers,
    FiSearch,
    FiStar,
    FiX,
    FiCalendar,
    FiCheckCircle,
    FiCode,
    FiRefreshCw,
} from "react-icons/fi";

import {
    TbApi,
    TbDatabase,
    TbDeviceDesktopCode,
} from "react-icons/tb";

import "./Projects.css";

const API_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const iconBySkill = {
    react: FiCode,
    javascript: FiCode,
    "node.js": TbDeviceDesktopCode,
    nodejs: TbDeviceDesktopCode,
    express: TbApi,
    "express.js": TbApi,
    postgresql: TbDatabase,
    postgres: TbDatabase,
    mysql: TbDatabase,
};

const fallbackProjects = [
    {
        id: 1,
        title: "Reading Journal",
        slug: "reading-journal",
        short_description: "A full-stack reading journal application.",
        description:
            "A web application that helps readers organize their books, rate what they read, and keep personal reading notes in one place.",
        project_type: "Full Stack Web Application",
        status: "completed",
        featured: true,
        is_active: true,
        display_order: 1,
        github_url: "",
        live_url: "",
        features: [
            "Add and manage books",
            "Rate books",
            "Add personal reading notes",
            "PostgreSQL database integration",
        ],
        skills: ["React", "Node.js", "Express.js", "PostgreSQL"],
    },
    {
        id: 2,
        title: "Portfolio Website",
        slug: "portfolio-website",
        short_description: "Personal developer portfolio website.",
        description:
            "A full-stack portfolio website built to present projects, technical skills, work experience, and certifications through a responsive interface.",
        project_type: "Full Stack Web Application",
        status: "in-progress",
        featured: true,
        is_active: true,
        display_order: 2,
        github_url: "",
        live_url: "",
        features: [
            "Responsive portfolio website built with React",
            "Multi-page navigation using React Router",
            "Dynamic projects and skills sections loaded from PostgreSQL",
            "REST API built with Node.js and Express.js",
            "Contact form to send messages",
        ],
        skills: [
            "React",
            "Node.js",
            "Express.js",
            "PostgreSQL",
            "JavaScript",
        ],
    },
];

function normalizeProject(project) {
    const features = Array.isArray(project.features)
        ? project.features
        : Array.isArray(project.project_features)
          ? project.project_features
          : [];

    const skills = Array.isArray(project.skills)
        ? project.skills
        : Array.isArray(project.technologies)
          ? project.technologies
          : [];

    return {
        ...project,
        features: features
            .map((item) =>
                typeof item === "string" ? item : item?.feature
            )
            .filter(Boolean),

        skills: skills
            .map((item) =>
                typeof item === "string" ? item : item?.name
            )
            .filter(Boolean),

        featured:
            project.featured === true ||
            project.featured === "true" ||
            project.featured === 1,
    };
}

function formatStatus(status = "") {
    const value = String(status || "")
        .toLowerCase()
        .replaceAll("-", " ");

    if (value === "in progress") {
        return "In progress";
    }

    return value
        ? value.charAt(0).toUpperCase() + value.slice(1)
        : "Project";
}

function ProjectIcon({ name = "" }) {
    const Icon =
        iconBySkill[String(name).toLowerCase()] || FiLayers;

    return <Icon aria-hidden="true" />;
}

function hasValidExternalUrl(url) {
    if (typeof url !== "string" || !url.trim()) {
        return false;
    }

    try {
        const parsedUrl = new URL(url.trim());

        return (
            ["http:", "https:"].includes(parsedUrl.protocol) &&
            !url.includes("YOUR_GITHUB_URL") &&
            !url.includes("YOUR_LIVE_URL")
        );
    } catch {
        return false;
    }
}

function ExternalProjectLink({
    url,
    label,
    ariaLabel,
    children,
}) {
    if (!hasValidExternalUrl(url)) {
        return null;
    }

    return (
        <a
            href={url.trim()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={ariaLabel || label}
            onClick={(event) => event.stopPropagation()}
        >
            {children}
        </a>
    );
}

function Projects() {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [activeFilter, setActiveFilter] = useState("all");
    const [selectedProject, setSelectedProject] = useState(null);

    async function loadProjects(signal) {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `${API_URL}/api/projects`,
                {
                    headers: {
                        Accept: "application/json",
                    },
                    signal,
                }
            );

            const contentType =
                response.headers.get("content-type") || "";

            if (!contentType.includes("application/json")) {
                throw new Error(
                    "The projects API did not return JSON. Check your backend URL."
                );
            }

            const result = await response.json();

            if (!response.ok || result?.success === false) {
                throw new Error(
                    result?.message ||
                        `Projects request failed (${response.status}).`
                );
            }

            const rows = Array.isArray(result)
                ? result
                : result?.data;

            if (!Array.isArray(rows)) {
                throw new Error(
                    result?.message ||
                        "The projects API returned an unexpected response."
                );
            }

            setProjects(
                rows
                    .filter(
                        (project) => project.is_active !== false
                    )
                    .map(normalizeProject)
            );
        } catch (err) {
            if (err.name !== "AbortError") {
                console.error("Projects fetch error:", err);

                setProjects(
                    fallbackProjects.map(normalizeProject)
                );

                setError(
                    "Showing sample project data because the projects API could not be reached."
                );
            }
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    }

    useEffect(() => {
        const controller = new AbortController();

        loadProjects(controller.signal);

        return () => controller.abort();
    }, []);

    useEffect(() => {
        if (!selectedProject) {
            return undefined;
        }

        function handleKeyDown(event) {
            if (event.key === "Escape") {
                setSelectedProject(null);
            }
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener(
                "keydown",
                handleKeyDown
            );
        };
    }, [selectedProject]);

    const filters = useMemo(() => {
        const types = [
            ...new Set(
                projects
                    .map((project) => project.project_type)
                    .filter(Boolean)
            ),
        ];

        return [
            { label: "All projects", value: "all" },
            { label: "Featured", value: "featured" },
            ...types.map((type) => ({
                label: type,
                value: type,
            })),
        ];
    }, [projects]);

    const filteredProjects = useMemo(() => {
        const query = search.trim().toLowerCase();

        return projects
            .filter((project) => {
                const matchesFilter =
                    activeFilter === "all" ||
                    (activeFilter === "featured" &&
                        project.featured) ||
                    project.project_type === activeFilter;

                const searchable = [
                    project.title,
                    project.short_description,
                    project.description,
                    project.project_type,
                    ...(project.skills || []),
                    ...(project.features || []),
                ]
                    .join(" ")
                    .toLowerCase();

                return (
                    matchesFilter &&
                    (!query || searchable.includes(query))
                );
            })
            .sort(
                (a, b) =>
                    Number(b.featured) - Number(a.featured) ||
                    Number(a.display_order ?? 999) -
                        Number(b.display_order ?? 999)
            );
    }, [projects, search, activeFilter]);

    const featuredCount = projects.filter(
        (project) => project.featured
    ).length;

    const completedCount = projects.filter(
        (project) =>
            project.status?.toLowerCase() === "completed"
    ).length;

    function clearFilters() {
        setSearch("");
        setActiveFilter("all");
    }

    return (
        <div className="projects-page">
            {/* Hero section */}
            <section className="projects-hero">
                <div
                    className="projects-hero-orb projects-hero-orb-one"
                    aria-hidden="true"
                />

                <div
                    className="projects-hero-orb projects-hero-orb-two"
                    aria-hidden="true"
                />

                <div className="projects-hero-inner">
                    <div className="projects-hero-copy">
                        <p className="projects-eyebrow">
                            <span /> Selected work
                        </p>

                        <h1>
                            Projects built with{" "}
                            <span>purpose.</span>
                        </h1>

                        <p className="projects-hero-description">
                            A closer look at the applications I build,
                            the problems I solve, and the technologies
                            I use to bring ideas to life.
                        </p>

                        <a
                            className="projects-hero-button"
                            href="#project-gallery"
                        >
                            Explore projects{" "}
                            <FiArrowUpRight aria-hidden="true" />
                        </a>
                    </div>

                    <div className="projects-hero-panel">
                        <div className="projects-panel-top">
                            <span className="projects-panel-dot" />
                            <span>PROJECT OVERVIEW</span>
                            <FiLayers aria-hidden="true" />
                        </div>

                        <div className="projects-stat-grid">
                            <div className="projects-stat">
                                <strong>
                                    {loading ? "—" : projects.length}
                                </strong>
                                <span>Projects</span>
                            </div>

                            <div className="projects-stat">
                                <strong>
                                    {loading ? "—" : featuredCount}
                                </strong>
                                <span>Featured</span>
                            </div>

                            <div className="projects-stat">
                                <strong>
                                    {loading ? "—" : completedCount}
                                </strong>
                                <span>Completed</span>
                            </div>
                        </div>

                        <div className="projects-panel-footer">
                            <span className="projects-live-dot" />
                            Learning by building, improving every release
                        </div>
                    </div>
                </div>

                <a
                    className="projects-scroll-cue"
                    href="#project-gallery"
                    aria-label="Scroll to projects"
                >
                    <span />
                </a>
            </section>

            {/* Project gallery */}
            <section
                className="projects-gallery section-shell"
                id="project-gallery"
            >
                <div className="projects-section-heading">
                    <div>
                        <p className="projects-eyebrow">
                            <span /> The portfolio
                        </p>

                        <h2>
                            Things I’ve <span>created</span>
                        </h2>

                        <p>
                            Explore each project’s goals, key features,
                            and technology stack.
                        </p>
                    </div>

                    <div className="projects-results-count">
                        <strong>
                            {filteredProjects.length
                                .toString()
                                .padStart(2, "0")}
                        </strong>
                        <span>projects shown</span>
                    </div>
                </div>

                {/* Search and filters */}
                <div className="projects-toolbar">
                    <div
                        className="projects-filter-list"
                        role="group"
                        aria-label="Filter projects"
                    >
                        {filters.map((filter) => (
                            <button
                                key={filter.value}
                                type="button"
                                className={`projects-filter ${
                                    activeFilter === filter.value
                                        ? "is-active"
                                        : ""
                                }`}
                                onClick={() =>
                                    setActiveFilter(filter.value)
                                }
                                aria-pressed={
                                    activeFilter === filter.value
                                }
                            >
                                {filter.value === "featured" && (
                                    <FiStar aria-hidden="true" />
                                )}

                                {filter.label}
                            </button>
                        ))}
                    </div>

                    <label className="projects-search">
                        <FiSearch aria-hidden="true" />

                        <input
                            type="search"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Search projects or tech..."
                            aria-label="Search projects"
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                                aria-label="Clear search"
                            >
                                <FiX aria-hidden="true" />
                            </button>
                        )}
                    </label>
                </div>

                {/* Loading state */}
                {loading && (
                    <div
                        className="projects-state"
                        role="status"
                    >
                        <span className="projects-spinner" />
                        <p>Loading projects...</p>
                    </div>
                )}

                {/* API warning */}
                {!loading && error && (
                    <p
                        className="projects-notice"
                        role="status"
                    >
                        <FiRefreshCw aria-hidden="true" />
                        {" "}
                        {error}
                    </p>
                )}

                {/* Empty state */}
                {!loading && filteredProjects.length === 0 && (
                    <div className="projects-empty">
                        <FiSearch aria-hidden="true" />

                        <h3>No projects found</h3>

                        <p>
                            Try a different search term or filter.
                        </p>

                        <button
                            type="button"
                            onClick={clearFilters}
                        >
                            Clear filters
                        </button>
                    </div>
                )}

                {/* Project cards */}
                {!loading && filteredProjects.length > 0 && (
                    <div className="projects-grid">
                        {filteredProjects.map((project, index) => (
                            <article
                                className={`project-card ${
                                    project.featured
                                        ? "project-card-featured"
                                        : ""
                                }`}
                                key={
                                    project.id ??
                                    project.slug ??
                                    project.title
                                }
                                style={{
                                    "--card-index": index,
                                }}
                            >
                                <div className="project-card-visual">
                                    <div
                                        className={`project-visual-placeholder project-visual-${
                                            index % 3
                                        } ${
                                            project.image_url
                                                ? "project-image-hidden"
                                                : ""
                                        }`}
                                        aria-hidden="true"
                                    >
                                        <span className="project-visual-grid" />

                                        <div className="project-visual-window">
                                            <div className="project-window-bar">
                                                <i />
                                                <i />
                                                <i />
                                            </div>

                                            <div className="project-window-content">
                                                <span className="project-window-line wide" />
                                                <span className="project-window-line" />

                                                <div className="project-window-blocks">
                                                    <i />
                                                    <i />
                                                    <i />
                                                </div>

                                                <span className="project-window-line short" />
                                            </div>
                                        </div>

                                        <span className="project-visual-index">
                                            {String(index + 1).padStart(
                                                2,
                                                "0"
                                            )}
                                        </span>
                                    </div>

                                    {project.image_url && (
                                        <img
                                            src={project.image_url}
                                            alt={`${project.title} preview`}
                                            className="project-card-image"
                                            loading="lazy"
                                            onError={(event) => {
                                                event.currentTarget.style.display =
                                                    "none";

                                                event.currentTarget.previousElementSibling?.classList.remove(
                                                    "project-image-hidden"
                                                );
                                            }}
                                        />
                                    )}

                                    <div className="project-card-badges">
                                        {project.featured && (
                                            <span className="project-featured-badge">
                                                <FiStar aria-hidden="true" />
                                                {" "}Featured
                                            </span>
                                        )}

                                        <span
                                            className={`project-status status-${(
                                                project.status || "project"
                                            )
                                                .toLowerCase()
                                                .replaceAll(" ", "-")
                                                .replaceAll("_", "-")}`}
                                        >
                                            <span />
                                            {" "}
                                            {formatStatus(project.status)}
                                        </span>
                                    </div>
                                </div>

                                <div className="project-card-body">
                                    <div className="project-card-meta">
                                        <span>
                                            {project.project_type ||
                                                "Web Development"}
                                        </span>

                                        {project.start_date && (
                                            <span>
                                                <FiCalendar aria-hidden="true" />
                                                {" "}
                                                {String(
                                                    project.start_date
                                                ).slice(0, 4)}
                                            </span>
                                        )}
                                    </div>

                                    <h3>{project.title}</h3>

                                    <p className="project-card-description">
                                        {project.short_description ||
                                            project.description}
                                    </p>

                                    {project.features.length > 0 && (
                                        <ul className="project-feature-preview">
                                            {project.features
                                                .slice(0, 3)
                                                .map(
                                                    (
                                                        feature,
                                                        featureIndex
                                                    ) => (
                                                        <li
                                                            key={`${project.id ?? project.slug ?? project.title}-feature-${featureIndex}`}
                                                        >
                                                            <FiCheckCircle aria-hidden="true" />
                                                            {" "}
                                                            {feature}
                                                        </li>
                                                    )
                                                )}
                                        </ul>
                                    )}

                                    <div className="project-tech-list">
                                        {project.skills
                                            .slice(0, 5)
                                            .map((skill) => (
                                                <span key={skill}>
                                                    <ProjectIcon
                                                        name={skill}
                                                    />
                                                    {skill}
                                                </span>
                                            ))}

                                        {project.skills.length > 5 && (
                                            <span className="project-tech-more">
                                                +{project.skills.length - 5}
                                            </span>
                                        )}
                                    </div>

                                    <div className="project-card-footer">
                                        <button
                                            type="button"
                                            className="project-details-button"
                                            onClick={() =>
                                                setSelectedProject(project)
                                            }
                                        >
                                            View details{" "}
                                            <FiArrowUpRight aria-hidden="true" />
                                        </button>

                                        <div className="project-quick-links">
                                            <ExternalProjectLink
                                                url={project.github_url}
                                                label="GitHub"
                                                ariaLabel={`View ${project.title} source code on GitHub`}
                                            >
                                                <FiGithub size={16} />
                                                <span>GitHub</span>
                                            </ExternalProjectLink>

                                            <ExternalProjectLink
                                                url={project.live_url}
                                                label="Live Demo"
                                                ariaLabel={`View ${project.title} live demo`}
                                            >
                                                <FiExternalLink size={16} />
                                                <span>Live Demo</span>
                                            </ExternalProjectLink>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            {/* Contact CTA: internal React Router navigation */}
            <section className="projects-cta">
                <div className="projects-cta-icon">
                    <FiCode aria-hidden="true" />
                </div>

                <p className="projects-eyebrow">
                    <span /> Have an idea?
                </p>

                <h2>
                    Let’s build something <span>meaningful.</span>
                </h2>

                <p>
                    I’m always interested in learning, collaborating,
                    and creating useful digital experiences.
                </p>

                <Link to="/contact">
                    Get in touch{" "}
                    <FiArrowUpRight aria-hidden="true" />
                </Link>
            </section>

            {/* Project details modal */}
            {selectedProject && (
                <div
                    className="project-modal-backdrop"
                    role="presentation"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setSelectedProject(null);
                        }
                    }}
                >
                    <section
                        className="project-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="project-modal-title"
                    >
                        <button
                            className="project-modal-close"
                            type="button"
                            onClick={() =>
                                setSelectedProject(null)
                            }
                            aria-label="Close project details"
                        >
                            <FiX aria-hidden="true" />
                        </button>

                        <p className="projects-eyebrow">
                            <span /> Project details
                        </p>

                        <h2 id="project-modal-title">
                            {selectedProject.title}
                        </h2>

                        <p className="project-modal-description">
                            {selectedProject.description ||
                                selectedProject.short_description}
                        </p>

                        <div className="project-modal-meta">
                            <span>
                                {selectedProject.project_type ||
                                    "Web Development"}
                            </span>

                            <span
                                className={`project-status status-${(
                                    selectedProject.status || "project"
                                )
                                    .toLowerCase()
                                    .replaceAll(" ", "-")
                                    .replaceAll("_", "-")}`}
                            >
                                <span />
                                {" "}
                                {formatStatus(selectedProject.status)}
                            </span>
                        </div>

                        <h3>Key features</h3>

                        {selectedProject.features.length > 0 ? (
                            <ul className="project-modal-features">
                                {selectedProject.features.map(
                                    (feature, index) => (
                                        <li
                                            key={`${selectedProject.id ?? selectedProject.slug ?? selectedProject.title}-modal-${index}`}
                                        >
                                            <FiCheckCircle aria-hidden="true" />
                                            {" "}
                                            {feature}
                                        </li>
                                    )
                                )}
                            </ul>
                        ) : (
                            <p className="project-modal-muted">
                                Features will be added soon.
                            </p>
                        )}

                        <h3>Technology stack</h3>

                        <div className="project-tech-list project-modal-tech">
                            {selectedProject.skills.length > 0 ? (
                                selectedProject.skills.map((skill) => (
                                    <span key={skill}>
                                        <ProjectIcon name={skill} />
                                        {skill}
                                    </span>
                                ))
                            ) : (
                                <span>
                                    Technology details coming soon
                                </span>
                            )}
                        </div>

                        <div className="project-modal-actions">
                            {hasValidExternalUrl(
                                selectedProject.github_url
                            ) ? (
                                <a
                                    href={selectedProject.github_url.trim()}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <FiGithub aria-hidden="true" />
                                    {" "}Source code{" "}
                                    <FiArrowUpRight aria-hidden="true" />
                                </a>
                            ) : (
                                <span className="project-modal-link-unavailable">
                                    <FiGithub aria-hidden="true" />
                                    {" "}GitHub URL not added
                                </span>
                            )}

                            {hasValidExternalUrl(
                                selectedProject.live_url
                            ) ? (
                                <a
                                    href={selectedProject.live_url.trim()}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <FiExternalLink aria-hidden="true" />
                                    {" "}Live demo{" "}
                                    <FiArrowUpRight aria-hidden="true" />
                                </a>
                            ) : (
                                <span className="project-modal-link-unavailable">
                                    <FiExternalLink aria-hidden="true" />
                                    {" "}Live URL not added
                                </span>
                            )}
                        </div>
                    </section>
                </div>
            )}
        </div>
    );
}

export default Projects;