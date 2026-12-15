import { useEffect, useState } from "react";
import {
    FiArrowUpRight,
    FiBriefcase,
    FiCalendar,
    FiCheckCircle,
    FiMapPin,
    FiStar,
} from "react-icons/fi";
import "./Experience.css";

const API_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const fallback = [
    {
        id: 1,
        job_title: "Shopify Developer",
        employment_type: "Full-time",
        description:
            "Working on Shopify development, storefront customization and e-commerce related web development.",
        start_date: "2026-09-01",
        end_date: null,
        is_current: true,
        display_order: 1,
        company_name: "Growthloom Media",
        responsibilities: [
            "Develop and customize Shopify storefronts.",
            "Work on responsive e-commerce interfaces.",
            "Implement and maintain website components.",
        ],
    },
];

const dateLabel = (value) => {
    if (!value) return "";
    const date = new Date(`${String(value).slice(0, 10)}T12:00:00Z`);
    return Number.isNaN(date.getTime())
        ? ""
        : date.toLocaleDateString("en-US", {
              month: "short",
              year: "numeric",
              timeZone: "UTC",
          });
};

const duration = (start, end, current) => {
    if (!start) return "";
    const from = new Date(`${String(start).slice(0, 10)}T12:00:00Z`);
    const to =
        current || !end
            ? new Date()
            : new Date(`${String(end).slice(0, 10)}T12:00:00Z`);

    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return "";

    const months = Math.max(
        0,
        (to.getFullYear() - from.getFullYear()) * 12 +
            to.getMonth() -
            from.getMonth()
    );
    const years = Math.floor(months / 12);
    const remainder = months % 12;

    if (years) {
        return `${years} yr${years > 1 ? "s" : ""}${
            remainder ? ` ${remainder} mo` : ""
        }`;
    }

    return months ? `${months} mo` : "Less than a month";
};

const normalize = (item) => ({
    ...item,
    company_name: item.company_name || item.company?.name || "Company",
    company_logo:
        item.company_logo || item.logo_url || item.company?.logo_url || "",
    responsibilities: Array.isArray(item.responsibilities)
        ? item.responsibilities
              .map((entry) =>
                  typeof entry === "string" ? entry : entry?.responsibility
              )
              .filter(Boolean)
        : Array.isArray(item.experience_responsibilities)
          ? item.experience_responsibilities
                .map((entry) =>
                    typeof entry === "string" ? entry : entry?.responsibility
                )
                .filter(Boolean)
          : [],
});

export default function Experience() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [notice, setNotice] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        const fetchExperience = async () => {
            try {
                const response = await fetch(`${API_URL}/api/experience`, {
                    signal: controller.signal,
                });

                if (!response.ok) {
                    throw new Error(`Request failed (${response.status})`);
                }

                const body = await response.json();
                const rows = Array.isArray(body) ? body : body?.data;

                if (body?.success === false || !Array.isArray(rows)) {
                    throw new Error(
                        body?.message || "Unexpected experience API response"
                    );
                }

                setItems(rows.map(normalize));
                setNotice("");
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Error fetching experience:", error);
                    setItems(fallback.map(normalize));
                    setNotice(
                        "Live experience data is unavailable right now. Showing saved information."
                    );
                }
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        };

        fetchExperience();
        return () => controller.abort();
    }, []);

    const ordered = [...items].sort(
        (a, b) => Number(a.display_order || 0) - Number(b.display_order || 0)
    );

    return (
        <main className="experience-page">
            <section className="experience-hero">
                <div className="experience-hero-glow" aria-hidden="true" />
                <div className="experience-shell experience-hero-layout">
                    <div className="experience-hero-copy">
                        <p className="experience-kicker">
                            <span className="experience-kicker-line" />
                            My journey
                        </p>
                        <h1>
                            Work, growth
                            <br />
                            <span>and experience.</span>
                        </h1>
                        <p className="experience-intro">
                            A snapshot of the roles, teams, and hands-on work
                            shaping my journey as a developer.
                        </p>
                        <a className="experience-primary-link" href="#experience-list">
                            Explore my journey <FiArrowUpRight />
                        </a>
                    </div>

                    <aside className="experience-highlight">
                        <div className="experience-highlight-top">
                            <span className="experience-highlight-icon">
                                <FiBriefcase />
                            </span>
                            <span className="experience-highlight-label">
                                PROFESSIONAL EXPERIENCE
                            </span>
                        </div>
                        <div className="experience-highlight-number">
                            {String(ordered.length).padStart(2, "0")}
                        </div>
                        <p>
                            {ordered.length === 1
                                ? "role and counting"
                                : "roles and counting"}
                        </p>
                        <div className="experience-highlight-rule" />
                        <div className="experience-highlight-note">
                            <FiStar />
                            <span>Learning by building and doing.</span>
                        </div>
                    </aside>
                </div>
                <div className="experience-hero-bottom" aria-hidden="true">
                    <span />
                </div>
            </section>

            <section
                className="experience-section experience-shell"
                id="experience-list"
            >
                <header className="experience-section-heading">
                    <div>
                        <p className="experience-kicker">
                            <span className="experience-kicker-line" />
                            Career timeline
                        </p>
                        <h2>
                            The journey <span>so far.</span>
                        </h2>
                        <p className="experience-section-description">
                            The work I’ve done and the skills I keep building.
                        </p>
                    </div>
                    <div className="experience-total">
                        <strong>{String(ordered.length).padStart(2, "0")}</strong>
                        <span>{ordered.length === 1 ? "entry" : "entries"}</span>
                    </div>
                </header>

                {loading && (
                    <div className="experience-state" role="status">
                        <span className="experience-spinner" />
                        Loading experience…
                    </div>
                )}

                {!loading && notice && (
                    <p className="experience-notice">{notice}</p>
                )}

                {!loading && ordered.length === 0 && (
                    <div className="experience-empty">
                        <FiBriefcase />
                        <h3>Your next chapter starts here.</h3>
                        <p>Experience entries will appear here when added.</p>
                    </div>
                )}

                {!loading && ordered.length > 0 && (
                    <div className="experience-timeline">
                        {ordered.map((item, index) => {
                            const start = dateLabel(item.start_date);
                            const end = item.is_current
                                ? "Present"
                                : dateLabel(item.end_date) || "Completed";
                            const time = duration(
                                item.start_date,
                                item.end_date,
                                item.is_current
                            );

                            return (
                                <article
                                    className="experience-entry"
                                    style={{ "--entry-index": index }}
                                    key={item.id ?? `${item.company_name}-${index}`}
                                >
                                    <div className="experience-timeline-marker">
                                        {String(index + 1).padStart(2, "0")}
                                    </div>

                                    <div className="experience-card">
                                        <div className="experience-card-header">
                                            <div className="experience-role-type">
                                                {item.employment_type || "Professional experience"}
                                            </div>
                                            {item.is_current && (
                                                <span className="experience-current">
                                                    <i /> Current role
                                                </span>
                                            )}
                                        </div>

                                        <div className="experience-company-row">
                                            <div className="experience-company-logo">
                                                {item.company_logo ? (
                                                    <img src={item.company_logo} alt="" />
                                                ) : (
                                                    (item.company_name || "C")
                                                        .trim()
                                                        .charAt(0)
                                                        .toUpperCase()
                                                )}
                                            </div>
                                            <div className="experience-role-copy">
                                                <h3>{item.job_title || "Professional role"}</h3>
                                                <p>{item.company_name}</p>
                                            </div>
                                        </div>

                                        <div className="experience-meta">
                                            {(start || end) && (
                                                <span>
                                                    <FiCalendar />
                                                    {start || "Date not set"} — {end}
                                                </span>
                                            )}
                                            {item.location && (
                                                <span>
                                                    <FiMapPin />
                                                    {item.location}
                                                </span>
                                            )}
                                            {time && <span className="experience-duration">{time}</span>}
                                        </div>

                                        {item.description && (
                                            <p className="experience-description">
                                                {item.description}
                                            </p>
                                        )}

                                        {item.responsibilities.length > 0 && (
                                            <div className="experience-responsibilities">
                                                <h4>Key contributions</h4>
                                                <ul>
                                                    {item.responsibilities.map((responsibility, i) => (
                                                        <li key={`${item.id ?? index}-${i}`}>
                                                            <FiCheckCircle />
                                                            <span>{responsibility}</span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>

            <section className="experience-cta">
                <div className="experience-cta-inner">
                    <p className="experience-kicker">
                        <span className="experience-kicker-line" />
                        What’s next
                    </p>
                    <h2>
                        Always learning.
                        <br />
                        <span>Always building.</span>
                    </h2>
                    <p>
                        I’m excited to keep growing, solving real problems, and
                        creating thoughtful digital experiences.
                    </p>
                    <a className="experience-primary-link" href="/contact">
                        Let’s connect <FiArrowUpRight />
                    </a>
                </div>
            </section>
        </main>
    );
}
