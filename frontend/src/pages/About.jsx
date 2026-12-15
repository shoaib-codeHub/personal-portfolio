import { useEffect, useState } from "react";
import {
    FiArrowUpRight,
    FiActivity,
    FiBookOpen,
    FiBriefcase,
    FiCheckCircle,
    FiCode,
    FiCompass,
    FiDatabase,
    FiDroplet,
    FiExternalLink,
    FiGithub,
    FiGlobe,
    FiLinkedin,
    FiMapPin,
    FiMonitor,
    FiServer,
    FiTarget,
    FiUser,
    FiZap,
} from "react-icons/fi";
import { FaFacebookF } from "react-icons/fa";
import profileAsset from "../assets/profile.jpeg";
import "./About.css";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

const education = [
    {
        school: "Shekhawati Institute of Engineering & Technology, Sikar",
        qualification: "Bachelor of Computer Applications (BCA)",
        field: "Information Technology",
        period: "Jul 2023 – Sep 2026",
        grade: "A",
        mark: "01",
    },
    {
        school: "Government Senior Secondary School, Khandela",
        qualification: "Senior Secondary Education",
        field: "School education",
        subjects: [
            { name: "Physics", icon: FiZap, tone: "physics" },
            { name: "Chemistry", icon: FiDroplet, tone: "chemistry" },
            { name: "Biology", icon: FiActivity, tone: "biology" },
        ],
        period: "May 2022 – Mar 2023",
        grade: "",
        url: "",
        mark: "02",
    },
];

const focusAreas = [
    { icon: FiMonitor, title: "Frontend development", text: "Responsive, accessible interfaces with React, JavaScript, HTML, and CSS." },
    { icon: FiServer, title: "Backend development", text: "Building APIs and application logic with Node.js and Express.js." },
    { icon: FiDatabase, title: "Database design", text: "Structuring and querying relational data with PostgreSQL and MySQL." },
    { icon: FiZap, title: "Continuous learning", text: "Turning new concepts into practical projects and improving through iteration." },
];

function safeText(value, fallback = "") {
    return typeof value === "string" && value.trim() ? value : fallback;
}

async function fetchJson(url, signal) {
    const response = await fetch(url, {
        signal,
        headers: { Accept: "application/json" },
    });
    const contentType = response.headers.get("content-type") || "";
    if (!response.ok || !contentType.includes("application/json")) {
        const body = await response.text();
        throw new Error(`API request failed (${response.status}) for ${url}. ${body.slice(0, 100)}`);
    }
    return response.json();
}

function extractRows(payload) {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    if (Array.isArray(payload?.data?.data)) return payload.data.data;
    return [];
}

function SocialIcon({ platform }) {
    const value = String(platform || "").toLowerCase();

    if (value.includes("github")) return <FiGithub />;
    if (value.includes("linkedin")) return <FiLinkedin />;
    if (value.includes("facebook")) return <FaFacebookF />;
    if (value.includes("website") || value.includes("portfolio")) {
        return <FiGlobe />;
    }

    return <FiExternalLink />;
}
export default function About() {
    const [profile, setProfile] = useState(null);
    const [socialLinks, setSocialLinks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [apiError, setApiError] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        async function loadAboutData() {
            setLoading(true);
            setApiError("");
            const [profileResult, socialResult] = await Promise.allSettled([
                fetchJson(`${API_BASE}/api/profile`, controller.signal),
                fetchJson(`${API_BASE}/api/social-links`, controller.signal),
            ]);
            if (controller.signal.aborted) return;

            if (profileResult.status === "fulfilled") {
                const rows = extractRows(profileResult.value);
                setProfile(rows[0] || null);
            } else if (profileResult.reason?.name !== "AbortError") {
                setApiError(profileResult.reason?.message || "Unable to load profile details.");
            }

            if (socialResult.status === "fulfilled") {
                setSocialLinks(extractRows(socialResult.value).filter((item) => item.is_active !== false));
            }
            setLoading(false);
        }
        loadAboutData();
        return () => controller.abort();
    }, []);

    const name = safeText(profile?.full_name, "Mohammed Shoaib");
    const title = safeText(profile?.professional_title, "Full-Stack Web Developer");
    const headline = safeText(profile?.headline, "Building modern, responsive, and scalable web experiences.");
    const bio = safeText(profile?.bio, "I enjoy building modern, responsive, and user-focused web applications. My work spans frontend interfaces, backend APIs, and relational databases. I like solving practical problems, turning ideas into useful digital products, and continuously improving my skills.");
    const shortBio = safeText(profile?.short_bio, "Full-Stack Web Developer focused on responsive, scalable, and user-friendly web applications.");
    const location = safeText(profile?.location, "Jaipur, India");
    const apiProfileImage = safeText(profile?.profile_image_url, "");
    // Local assets imported by Vite are reliable; a filesystem-like DB path is not a browser URL.
    const portraitSrc =
        apiProfileImage.startsWith("https://") ||
            apiProfileImage.startsWith("http://") ||
            apiProfileImage.startsWith("/")
            ? apiProfileImage
            : profileAsset;
    const email = safeText(profile?.email, "");
    const isAvailable = profile?.available_for_work !== false;

    return (
        <main className="about-page">
            <section className="about-hero">
                <div className="about-hero-grid" aria-hidden="true" />
                <div className="about-shell about-hero-layout">
                    <div className="about-hero-copy">
                        <p className="about-kicker"><span /> A LITTLE ABOUT ME</p>
                        <h1>Curious by nature.<br /><span>Developer by craft.</span></h1>
                        <p className="about-hero-description">{headline}</p>
                        <div className="about-hero-meta">
                            <span><FiMapPin /> {location}</span>
                            <span className={isAvailable ? "about-availability is-available" : "about-availability"}>
                                <i /> {isAvailable ? "Open to opportunities" : "Not currently available"}
                            </span>
                        </div>
                        <a className="about-primary-link" href="#about-story">Get to know me <FiArrowUpRight /></a>
                    </div>

                    <div className="about-portrait-wrap">
                        <div
                            className="about-portrait-orbit orbit-one"
                            aria-hidden="true"
                        />
                        <div
                            className="about-portrait-orbit orbit-two"
                            aria-hidden="true"
                        />

                        <div className="about-portrait-frame">
                            <img
                                src={portraitSrc || profileAsset}
                                alt={`${name || "Mohammed Shoaib"} portrait`}
                                className="about-portrait-image"
                                onError={(event) => {
                                    if (event.currentTarget.dataset.fallbackApplied !== "true") {
                                        event.currentTarget.dataset.fallbackApplied = "true";
                                        event.currentTarget.src = profileAsset;
                                    } else {
                                        event.currentTarget.style.display = "none";
                                    }
                                }}
                            />

                            <div className="about-portrait-caption">
                                <span className="about-caption-dot" />
                                PEREGRINE / PROFILE
                            </div>
                        </div>

                        <div className="about-floating-note">
                            <FiCode />
                            <span>Build with purpose.</span>
                        </div>
                    </div>

                </div>
                <div className="about-hero-bottom" aria-hidden="true"><span /></div>
            </section>

            <section className="about-shell about-intro-section" id="about-story">
                <div className="about-section-label"><span>01</span><span className="about-label-line" /> THE STORY</div>
                <div className="about-story-layout">
                    <div className="about-story-heading">
                        <p className="about-kicker"><span /> WHO I AM</p>
                        <h2>Good work starts with <span>good questions.</span></h2>
                        <p className="about-short-bio">{shortBio}</p>
                    </div>
                    <div className="about-story-copy">
                        <p>{bio}</p>
                        <p>I value clean structure, thoughtful user experiences, and solutions that are practical to maintain. Whether I’m refining a responsive interface, connecting an API, or shaping a database schema, I aim to understand the problem first and build with intention.</p>
                        {loading && <span className="about-loading-note">Loading profile details…</span>}
                        {apiError && <span className="about-api-note">Profile API note: {apiError}</span>}
                    </div>
                </div>
            </section>

            <section className="about-focus-section">
                <div className="about-shell">
                    <div className="about-section-heading">
                        <div>
                            <p className="about-kicker"><span /> WHAT I BRING</p>
                            <h2>From idea to <span>implementation.</span></h2>
                        </div>
                        <p className="about-section-subtitle">A practical full-stack mindset, from the first interface sketch to data-backed features.</p>
                    </div>
                    <div className="about-focus-grid">
                        {focusAreas.map((area, index) => {
                            const Icon = area.icon;
                            return (
                                <article className="about-focus-card" style={{ "--about-index": index }} key={area.title}>
                                    <div className="about-focus-top"><span className="about-focus-icon"><Icon /></span><span className="about-focus-number">0{index + 1}</span></div>
                                    <h3>{area.title}</h3>
                                    <p>{area.text}</p>
                                    <span className="about-card-arrow"><FiArrowUpRight /></span>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            <section className="about-shell about-education-section" id="education">
                <div className="about-section-label"><span>02</span><span className="about-label-line" /> EDUCATION</div>
                <div className="about-section-heading about-education-heading">
                    <div>
                        <p className="about-kicker"><span /> LEARNING FOUNDATION</p>
                        <h2>Built on <span>learning.</span></h2>
                    </div>
                    <p className="about-section-subtitle">The academic foundation behind my interest in technology and software development.</p>
                </div>
                <div className="about-education-list">
                    {education.map((item) => (
                        <article className={`about-education-card${item.subjects ? " has-subjects" : ""}`} key={item.mark}>
                            <div className="about-education-mark">{item.mark}</div>
                            <div className="about-education-main">
                                <div className="about-education-topline"><span className="about-education-type"><FiBookOpen /> EDUCATION</span><span className="about-education-period">{item.period}</span></div>
                                <h3>{item.school}</h3>
                                <p className="about-education-qualification">{item.qualification}{item.field ? ` · ${item.field}` : ""}</p>
                                {item.grade && <span className="about-grade"><FiCheckCircle /> Grade: {item.grade}</span>}
                                {item.subjects && (

                                    <div className="about-major-subjects">
                                        <p className="about-subjects-heading">MAJOR SUBJECTS</p>

                                        <div className="about-subjects">
                                            <article className="about-subject-card physics">
                                                <span className="about-subject-icon">
                                                    <FiZap />
                                                </span>
                                                <div className="about-subject-info">
                                                    <strong>Physics</strong>
                                                    <span>Motion, energy &amp; matter</span>
                                                </div>
                                            </article>

                                            <article className="about-subject-card chemistry">
                                                <span className="about-subject-icon">
                                                    <FiDroplet />
                                                </span>
                                                <div className="about-subject-info">
                                                    <strong>Chemistry</strong>
                                                    <span>Elements &amp; reactions</span>
                                                </div>
                                            </article>

                                            <article className="about-subject-card biology">
                                                <span className="about-subject-icon">
                                                    <FiActivity />
                                                </span>
                                                <div className="about-subject-info">
                                                    <strong>Biology</strong>
                                                    <span>Life &amp; living systems</span>
                                                </div>
                                            </article>
                                        </div>
                                    </div>

                                )}
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            <section className="about-principles-section">
                <div className="about-shell about-principles-layout">
                    <div>
                        <p className="about-kicker"><span /> HOW I WORK</p>
                        <h2>Stay curious.<br /><span>Keep shipping.</span></h2>
                    </div>
                    <div className="about-principles-list">
                        <div><FiTarget /><p><strong>Purpose over complexity</strong><span>Choose the simplest solution that genuinely solves the problem.</span></p></div>
                        <div><FiCompass /><p><strong>Learn by building</strong><span>Turn concepts into real features, test them, and improve with feedback.</span></p></div>
                        <div><FiBriefcase /><p><strong>Think beyond the screen</strong><span>Consider maintainability, data, performance, and the people using the product.</span></p></div>
                    </div>
                </div>
            </section>

            <section className="about-shell about-connect-section" id="connect">
                <div className="about-connect-copy">
                    <p className="about-kicker"><span /> LET’S CONNECT</p>
                    <h2>Have a good idea?<br /><span>Let’s build it.</span></h2>
                    <p>I’m always interested in learning from other developers, exploring thoughtful ideas, and contributing to useful digital products.</p>
                    {email && <a className="about-primary-link" href={`mailto:${email}`}>Contact me <FiArrowUpRight /></a>}
                </div>
                <div className="about-social-panel">
                    <div className="about-social-panel-heading"><span>ELSEWHERE ON THE WEB</span><FiExternalLink /></div>
                    {socialLinks.length ? socialLinks.map((item) => (
                        <a className="about-social-link" key={item.id ?? item.url} href={item.url} target="_blank" rel="noreferrer">
                            <span className="about-social-icon"><SocialIcon platform={item.icon || item.platform} /></span>
                            <span className="about-social-text"><strong>{item.platform}</strong><small>{item.username || item.url}</small></span>
                            <FiArrowUpRight className="about-social-arrow" />
                        </a>
                    )) : (
                        <>
                            <a className="about-social-link" href="https://github.com/shoaib-codeHub" target="_blank" rel="noreferrer"><span className="about-social-icon"><FiGithub /></span><span className="about-social-text"><strong>GitHub</strong><small>shoaib-codeHub</small></span><FiArrowUpRight className="about-social-arrow" /></a>
                            <a className="about-social-link" href="https://www.linkedin.com/in/mohammed-shoaib-4581a7326" target="_blank" rel="noreferrer"><span className="about-social-icon"><FiLinkedin /></span><span className="about-social-text"><strong>LinkedIn</strong><small>Mohammed Shoaib</small></span><FiArrowUpRight className="about-social-arrow" /></a>
                        </>
                    )}
                </div>
            </section>
            <footer className="about-footer"><div className="about-shell"><span>MOHAMMED SHOAIB</span><span>Designed with intent · Built to grow <FiArrowUpRight /></span></div></footer>
        </main>
    );
}
