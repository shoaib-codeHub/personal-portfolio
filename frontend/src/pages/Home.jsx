
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

import Hero from "../components/Hero";
import PreviewSection from "../components/PreviewSection";
import "./Home.css";

const API_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

async function fetchApiJson(url) {
    const response = await fetch(url, {
        headers: {
            Accept: "application/json",
        },
    });

    const contentType = response.headers.get("content-type") || "";

    if (!response.ok || !contentType.includes("application/json")) {
        const body = await response.text();

        throw new Error(
            `API request failed (${response.status}) for ${url}. ` +
            `Expected JSON but received: ${body.slice(0, 120)}`
        );
    }

    return response.json();
}

function formatDate(date) {
    if (!date) return "";

    const parsedDate = new Date(`${String(date).slice(0, 10)}T12:00:00Z`);

    if (Number.isNaN(parsedDate.getTime())) return "";

    return parsedDate.toLocaleDateString("en-US", {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    });
}

function Home() {
    const [skillCategories, setSkillCategories] = useState([]);
    const [skillsLoading, setSkillsLoading] = useState(true);
    const [skillsError, setSkillsError] = useState("");

    const [projects, setProjects] = useState([]);
    const [projectsLoading, setProjectsLoading] = useState(true);
    const [projectsError, setProjectsError] = useState("");

    const [experiences, setExperiences] = useState([]);
    const [experienceLoading, setExperienceLoading] = useState(true);
    const [experienceError, setExperienceError] = useState("");

    const [certifications, setCertifications] = useState([]);
    const [certificationsLoading, setCertificationsLoading] = useState(true);
    const [certificationsError, setCertificationsError] = useState("");

    const [resume, setResume] = useState(null);
    const [resumeLoading, setResumeLoading] = useState(true);
    const [resumeError, setResumeError] = useState("");

    // Fetch skills
    useEffect(() => {
        const fetchSkills = async () => {
            try {
                const result = await fetchApiJson(
                    `${API_URL}/api/skills`
                );

                if (!result.success) {
                    throw new Error(
                        result.message || "Failed to load skills."
                    );
                }

                const skills = Array.isArray(result.data)
                    ? result.data
                    : [];

                const categoryOrder = [
                    "frontend",
                    "backend",
                    "database",
                ];

                const categories = categoryOrder.map((slug) => {
                    const categorySkills = skills.filter(
                        (skill) => skill.category_slug === slug
                    );

                    return {
                        slug,
                        name:
                            categorySkills[0]?.category_name ||
                            slug.charAt(0).toUpperCase() + slug.slice(1),
                        description:
                            categorySkills[0]?.category_description || "",
                        skills: categorySkills,
                    };
                });

                setSkillCategories(categories);
                setSkillsError("");
            } catch (error) {
                console.error("Skills fetch error:", error);
                setSkillsError(
                    error.message || "Unable to load skills."
                );
            } finally {
                setSkillsLoading(false);
            }
        };

        fetchSkills();
    }, []);

    // Fetch projects
    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const result = await fetchApiJson(
                    `${API_URL}/api/projects`
                );

                if (!result.success) {
                    throw new Error(
                        result.message || "Failed to load projects."
                    );
                }

                setProjects(
                    Array.isArray(result.data) ? result.data : []
                );
                setProjectsError("");
            } catch (error) {
                console.error("Projects fetch error:", error);
                setProjectsError(
                    error.message || "Unable to load projects."
                );
            } finally {
                setProjectsLoading(false);
            }
        };

        fetchProjects();
    }, []);

    // Fetch work experience
    useEffect(() => {
        const fetchExperience = async () => {
            try {
                const result = await fetchApiJson(
                    `${API_URL}/api/experience`
                );

                if (!result.success) {
                    throw new Error(
                        result.message ||
                        "Unable to load work experience."
                    );
                }

                setExperiences(
                    Array.isArray(result.data) ? result.data : []
                );
                setExperienceError("");
            } catch (error) {
                console.error("Experience fetch error:", error);
                setExperienceError(
                    error.message || "Unable to load experience."
                );
            } finally {
                setExperienceLoading(false);
            }
        };

        fetchExperience();
    }, []);

    // Fetch certifications
    useEffect(() => {
        const fetchCertifications = async () => {
            try {
                const result = await fetchApiJson(
                    `${API_URL}/api/certificates`
                );

                if (!result.success) {
                    throw new Error(
                        result.message ||
                        "Unable to load certifications."
                    );
                }

                setCertifications(
                    Array.isArray(result.data) ? result.data : []
                );
                setCertificationsError("");
            } catch (error) {
                console.error("Certifications fetch error:", error);
                setCertificationsError(
                    error.message || "Unable to load certifications."
                );
            } finally {
                setCertificationsLoading(false);
            }
        };

        fetchCertifications();
    }, []);

    // Fetch resume
    useEffect(() => {
        const fetchResume = async () => {
            try {
                const result = await fetchApiJson(
                    `${API_URL}/api/resume`
                );

                if (!result.success) {
                    throw new Error(
                        result.message || "Unable to load resume."
                    );
                }

                const resumes = Array.isArray(result.data)
                    ? result.data
                    : [];

                const primaryResume =
                    resumes.find((item) => item.is_primary) ||
                    resumes[0] ||
                    null;

                setResume(primaryResume);
                setResumeError("");
            } catch (error) {
                console.error("Resume fetch error:", error);
                setResumeError(
                    error.message || "Unable to load resume."
                );
            } finally {
                setResumeLoading(false);
            }
        };

        fetchResume();
    }, []);

    return (
        <>
            <Hero />

            {/* Skills */}
            <PreviewSection
                eyebrow="What I work with"
                title="Skills & Technologies"
                description="Explore the technologies I use to build responsive, reliable web applications."
                to="/skill"
                linkText="View All Skills"
            >
                {skillsLoading ? (
                    <p className="preview-description">
                        Loading skills...
                    </p>
                ) : skillsError ? (
                    <p className="error" role="alert">
                        {skillsError}
                    </p>
                ) : (
                    skillCategories.map((category) => (
                        <article
                            className="preview-card"
                            key={category.slug}
                        >
                            <h3>{category.name}</h3>

                            {category.description && (
                                <p>{category.description}</p>
                            )}

                            <div className="skill-tags">
                                {category.skills.length > 0 ? (
                                    category.skills.map(
                                        (skill, index) => (
                                            <span
                                                className="skill-tag"
                                                key={
                                                    skill.id ??
                                                    skill.slug ??
                                                    `${skill.name}-${index}`
                                                }
                                            >
                                                {skill.name}
                                            </span>
                                        )
                                    )
                                ) : (
                                    <p>No skills available yet.</p>
                                )}
                            </div>
                        </article>
                    ))
                )}
            </PreviewSection>

            {/* Projects */}
            <PreviewSection
                eyebrow="Selected work"
                title="Featured Projects"
                description="A selection of projects that demonstrate my development skills and problem-solving."
                to="/projects"
                linkText="View All Projects"
            >
                {projectsLoading ? (
                    <p className="preview-description">
                        Loading projects...
                    </p>
                ) : projectsError ? (
                    <p className="error" role="alert">
                        {projectsError}
                    </p>
                ) : projects.length === 0 ? (
                    <p className="preview-description">
                        No projects are available yet.
                    </p>
                ) : (
                    projects.slice(0, 3).map((project, projectIndex) => (
                        <article
                            className="preview-card"
                            key={
                                project.id ??
                                project.slug ??
                                `${project.title || "project"}-${projectIndex}`
                            }
                        >
                            <p className="preview-eyebrow">
                                {project.project_type || "PROJECT"}
                            </p>

                            <h3>{project.title}</h3>

                            <p>
                                {project.short_description ||
                                    project.description ||
                                    "Explore this project."}
                            </p>

                            {project.skills?.length > 0 && (
                                <div className="skill-tags">
                                    {project.skills
                                        .slice(0, 4)
                                        .map((skill, index) => (
                                            <span
                                                className="skill-tag"
                                                key={
                                                    skill.id ??
                                                    skill.slug ??
                                                    `${skill.name}-${index}`
                                                }
                                            >
                                                {skill.name}
                                            </span>
                                        ))}
                                </div>
                            )}

                            {project.features?.length > 0 && (
                                <ul className="project-feature-list">
                                    {project.features
                                        .slice(0, 3)
                                        .map((feature, index) => (
                                            <li
                                                key={
                                                    feature.id ??
                                                    `${feature.feature ?? feature}-${index}`
                                                }
                                            >
                                                {feature.feature ?? feature}
                                            </li>
                                        ))}
                                </ul>
                            )}

                            <Link
                                className="preview-link"
                                to="/projects"
                            >
                                Explore Projects ↗
                            </Link>
                        </article>
                    ))
                )}
            </PreviewSection>

            {/* Experience */}
            <PreviewSection
                eyebrow="My journey"
                title="Experience"
                description="My professional experience, roles, and responsibilities."
                to="/experience"
                linkText="Explore All Experience"
            >
                {experienceLoading ? (
                    <p>Loading experience...</p>
                ) : experienceError ? (
                    <p className="section-error" role="alert">
                        {experienceError}
                    </p>
                ) : experiences.length === 0 ? (
                    <p>No work experience available yet.</p>
                ) : (
                    experiences
                        .slice(0, 3)
                        .map((experience, experienceIndex) => {
                            const startDate = formatDate(
                                experience.start_date
                            );

                            const endDate = experience.is_current
                                ? "Present"
                                : formatDate(experience.end_date) ||
                                  "Completed";

                            const responsibilities = Array.isArray(
                                experience.responsibilities
                            )
                                ? experience.responsibilities
                                : [];

                            return (
                                <article
                                    className="preview-card"
                                    key={
                                        experience.id ??
                                        `${experience.company_name || "experience"}-${experience.job_title || ""}-${experienceIndex}`
                                    }
                                >
                                    <p className="preview-eyebrow">
                                        {experience.employment_type ||
                                            "Professional Experience"}
                                    </p>

                                    <h3>{experience.job_title}</h3>

                                    {experience.company_name && (
                                        <p className="experience-company">
                                            {experience.company_name}
                                        </p>
                                    )}

                                    {experience.location && (
                                        <p className="experience-location">
                                            {experience.location}
                                        </p>
                                    )}

                                    {(startDate || endDate) && (
                                        <p className="experience-date">
                                            {startDate ||
                                                "Start date unavailable"}
                                            {" — "}
                                            {endDate}
                                        </p>
                                    )}

                                    {experience.description && (
                                        <p>{experience.description}</p>
                                    )}

                                    {responsibilities.length > 0 && (
                                        <ul className="project-feature-list">
                                            {responsibilities
                                                .slice(0, 3)
                                                .map((item, index) => {
                                                    const responsibility =
                                                        typeof item === "string"
                                                            ? item
                                                            : item?.responsibility;

                                                    if (!responsibility) {
                                                        return null;
                                                    }

                                                    return (
                                                        <li
                                                            key={
                                                                item?.id ??
                                                                `${responsibility}-${index}`
                                                            }
                                                        >
                                                            {responsibility}
                                                        </li>
                                                    );
                                                })}
                                        </ul>
                                    )}
                                </article>
                            );
                        })
                )}
            </PreviewSection>

            {/* Certifications */}
            <PreviewSection
                eyebrow="Learning & growth"
                title="Certifications"
                description="Courses and credentials that support my technical development."
                to="/certifications"
                linkText="Explore All Certifications"
            >
                {certificationsLoading ? (
                    <p>Loading certifications...</p>
                ) : certificationsError ? (
                    <p className="section-error" role="alert">
                        {certificationsError}
                    </p>
                ) : certifications.length === 0 ? (
                    <p>No certifications available yet.</p>
                ) : (
                    certifications
                        .slice(0, 3)
                        .map((certificate, certificateIndex) => {
                            const issueDate = formatDate(
                                certificate.issue_date
                            );

                            return (
                                <article
                                    className="preview-card"
                                    key={
                                        certificate.id ??
                                        `${certificate.title || "certificate"}-${certificateIndex}`
                                    }
                                >
                                    <p className="preview-eyebrow">
                                        {certificate.type || "Certification"}
                                    </p>

                                    <h3>{certificate.title}</h3>

                                    <p className="certificate-issuer">
                                        {certificate.issuer}
                                    </p>

                                    {issueDate && (
                                        <p className="certificate-date">
                                            Issued {issueDate}
                                        </p>
                                    )}

                                    {certificate.description && (
                                        <p className="certificate-description">
                                            {certificate.description}
                                        </p>
                                    )}

                                    {certificate.credential_url && (
                                        <a
                                            className="certificate-link"
                                            href={certificate.credential_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            View Credential
                                            <span aria-hidden="true">
                                                ↗
                                            </span>
                                        </a>
                                    )}
                                </article>
                            );
                        })
                )}
            </PreviewSection>

            {/* Resume */}
            <PreviewSection
                eyebrow="My Background"
                title="Resume"
                description="Explore my professional experience, projects, education, and technical skills."
                to="/about"
                linkText="Explore My Background"
            >
                <article className="preview-card resume-card">
                    <p className="preview-eyebrow">
                        Professional Profile
                    </p>

                    <h3>{resume?.title || "My Resume"}</h3>

                    <p>
                        {resume?.description ||
                            "A detailed overview of my skills, work experience, projects, and qualifications as a Full-Stack Web Developer."}
                    </p>

                    {resumeLoading ? (
                        <p className="preview-description">
                            Loading resume...
                        </p>
                    ) : resumeError ? (
                        <p className="section-error" role="alert">
                            {resumeError}
                        </p>
                    ) : resume?.file_url ? (
                        <a
                            className="certificate-link"
                            href={resume.file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            View Resume
                            <span aria-hidden="true">↗</span>
                        </a>
                    ) : (
                        <p className="preview-description">
                            Resume is not available yet.
                        </p>
                    )}
                </article>
            </PreviewSection>
        </>
    );
}

export default Home;
