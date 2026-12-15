import { useEffect, useState } from "react";
import {
    FiArrowDownRight,
    FiArrowUpRight,
    FiCheckCircle,
    FiClock,
    FiGithub,
    FiGlobe,
    FiLinkedin,
    FiLoader,
    FiMail,
    FiMapPin,
    FiMessageCircle,
    FiSend,
    FiShield,
    FiUser,
    FiXCircle,
    FiX,
} from "react-icons/fi";
import { FaFacebookF } from "react-icons/fa";
import "./Contact.css";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

async function fetchJson(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            Accept: "application/json",
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...options.headers,
        },
    });
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
        const body = await response.text();
        throw new Error(`The API returned an unexpected response (${response.status}). ${body.slice(0, 100)}`);
    }
    const payload = await response.json();
    if (!response.ok || payload.success === false) {
        throw new Error(payload.message || `Request failed (${response.status}).`);
    }
    return payload;
}

function SocialIcon({ platform }) {
    const name = String(platform || "").toLowerCase();

    if (name.includes("github")) return <FiGithub />;
    if (name.includes("linkedin")) return <FiLinkedin />;
    if (name.includes("facebook")) return <FaFacebookF />;
    if (name.includes("website") || name.includes("portfolio")) return <FiGlobe />;

    return <FiArrowUpRight />;
}

export default function Contact() {
    const [profile, setProfile] = useState(null);
    const [socialLinks, setSocialLinks] = useState([]);
    const [profileLoading, setProfileLoading] = useState(true);
    const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
    const [sending, setSending] = useState(false);
    const [feedback, setFeedback] = useState({ type: "", message: "" });

    // Dismiss a successful submission toast after five seconds.
    useEffect(() => {
        if (feedback.type !== "success" || !feedback.message) return undefined;
        const timeoutId = window.setTimeout(() => {
            setFeedback({ type: "", message: "" });
        }, 5000);
        return () => window.clearTimeout(timeoutId);
    }, [feedback.type, feedback.message]);

    useEffect(() => {
        const controller = new AbortController();
        const loadContactInfo = async () => {
            const [profileResult, socialResult] = await Promise.allSettled([
                fetchJson(`${API_BASE}/api/profile`, { signal: controller.signal }),
                fetchJson(`${API_BASE}/api/social-links`, { signal: controller.signal }),
            ]);
            if (controller.signal.aborted) return;
            if (profileResult.status === "fulfilled") {
                const data = profileResult.value.data;
                setProfile(Array.isArray(data) ? data[0] || null : data || null);
            }
            if (socialResult.status === "fulfilled") {
                const data = socialResult.value.data;
                setSocialLinks((Array.isArray(data) ? data : []).filter((item) => item.is_active !== false));
            }
            setProfileLoading(false);
        };
        loadContactInfo();
        return () => controller.abort();
    }, []);

    const name = profile?.full_name || "Mohammed Shoaib";
    const email = profile?.email || "mohammedshoaib.connect@gmail.com";
    const location = profile?.location || "Jaipur, India";
    const isAvailable = profile?.available_for_work !== false;

    const updateField = (event) => {
        const { name: field, value } = event.target;
        setForm((current) => ({ ...current, [field]: value }));
        if (feedback.message) setFeedback({ type: "", message: "" });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setFeedback({ type: "", message: "" });
        setSending(true);
        try {
            await fetchJson(`${API_BASE}/api/contact`, {
                method: "POST",
                body: JSON.stringify({
                    name: form.name.trim(),
                    email: form.email.trim(),
                    subject: form.subject.trim(),
                    message: form.message.trim(),
                }),
            });
            setFeedback({ type: "success", message: "Message sent successfully. Thanks for reaching out — I'll get back to you soon." });
            setForm({ name: "", email: "", subject: "", message: "" });
        } catch (error) {
            setFeedback({
                type: "error",
                message: `${error.message || "Unable to send your message."} You can email me directly at ${email}.`,
            });
        } finally {
            setSending(false);
        }
    };

    return (
        <main className="contact-page">
            <section className="contact-hero">
                <div className="contact-grid-glow" aria-hidden="true" />
                <div className="contact-shell contact-hero-inner">
                    <div className="contact-intro">
                        <p className="contact-eyebrow"><span /> LET'S START A CONVERSATION</p>
                        <h1>Have an idea?<br /><span>Let's make it real.</span></h1>
                        <p className="contact-lead">
                            Have a project in mind, an opportunity to discuss, or just want to connect? Send me a message. I'd love to hear what you're working on.
                        </p>
                        <div className="contact-status-row">
                            <span className={`contact-status ${isAvailable ? "is-open" : "is-closed"}`}>
                                <i /> {isAvailable ? "Open to opportunities" : "Not currently available"}
                            </span>
                            <span className="contact-location"><FiMapPin /> {location}</span>
                        </div>
                        <a className="contact-scroll-link" href="#contact-form">Let's talk <FiArrowDownRight /></a>
                    </div>

                    <aside className="contact-info-card">
                        <div className="contact-card-orb" aria-hidden="true" />
                        <div className="contact-info-top"><span className="contact-info-icon"><FiMessageCircle /></span><span className="contact-card-index">01 / CONNECT</span></div>
                        <p className="contact-info-label">A GOOD PLACE TO BEGIN</p>
                        <h2>Tell me what<br />you're building.</h2>
                        <p className="contact-info-description">Share a few details and I'll get back to you as soon as I can.</p>
                        <a className="contact-email-link" href={`mailto:${email}`}><FiMail /><span>{email}</span><FiArrowUpRight /></a>
                        <div className="contact-card-bottom"><FiShield /><span>Your details are only used to respond to your message.</span></div>
                    </aside>
                </div>
                <div className="contact-hero-line" aria-hidden="true" />
            </section>

            <section className="contact-main-section" id="contact-form">
                <div className="contact-shell contact-main-grid">
                    <div className="contact-form-intro">
                        <p className="contact-eyebrow"><span /> SEND A MESSAGE</p>
                        <h2>Let's talk about<br /><span>your next step.</span></h2>
                        <p>Fill in the form with a little context. Whether it's freelance work, a collaboration, a role, or a question, I'm happy to hear from you.</p>
                        <div className="contact-socials">
                            <p>OR FIND ME HERE</p>
                            {socialLinks.length > 0 ? socialLinks.map((item) => (
                                <a key={item.id ?? item.url} href={item.url} target="_blank" rel="noreferrer" aria-label={item.platform}>
                                    <SocialIcon platform={item.icon || item.platform} /><span>{item.platform}</span><FiArrowUpRight className="contact-social-arrow" />
                                </a>
                            )) : (
                                <>
                                    <a href="https://github.com/shoaib-codeHub" target="_blank" rel="noreferrer"><FiGithub /><span>GitHub</span><FiArrowUpRight className="contact-social-arrow" /></a>
                                    <a href="https://www.linkedin.com/in/mohammed-shoaib-4581a7326" target="_blank" rel="noreferrer"><FiLinkedin /><span>LinkedIn</span><FiArrowUpRight className="contact-social-arrow" /></a>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="contact-form-panel">
                        <div className="contact-form-heading"><div><span>MESSAGE FORM</span><h3>What can I help with?</h3></div><span className="contact-form-spark"><FiSend /></span></div>
                        <form onSubmit={handleSubmit} className="contact-form">
                            <div className="contact-field-row">
                                <label className="contact-field"><span>Your name</span><div className="contact-input-wrap"><FiUser /><input name="name" type="text" autoComplete="name" placeholder="e.g. Alex Morgan" value={form.name} onChange={updateField} minLength={2} maxLength={100} required /></div></label>
                                <label className="contact-field"><span>Email address</span><div className="contact-input-wrap"><FiMail /><input name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={updateField} maxLength={254} required /></div></label>
                            </div>
                            <label className="contact-field"><span>Subject</span><input className="contact-plain-input" name="subject" type="text" placeholder="Project inquiry, opportunity, collaboration..." value={form.subject} onChange={updateField} minLength={3} maxLength={160} required /></label>
                            <label className="contact-field"><span>Your message</span><textarea name="message" placeholder="Tell me a little about what you have in mind..." value={form.message} onChange={updateField} minLength={10} maxLength={5000} rows={6} required /></label>
                            <div className="contact-form-bottom"><span><i /> Required fields</span><span>{form.message.length}/5000</span></div>
                            <button className="contact-submit" type="submit" disabled={sending}>
                                {sending ? <><FiLoader className="contact-spinner" /> Sending message...</> : <>Send message <FiArrowUpRight /></>}
                            </button>
                            {feedback.message && (
                                <div className={`contact-toast ${feedback.type}`} role={feedback.type === "error" ? "alert" : "status"} aria-live="polite">
                                    <span className="contact-toast-icon">
                                        {feedback.type === "success" ? <FiCheckCircle /> : <FiXCircle />}
                                    </span>
                                    <span className="contact-toast-copy">{feedback.message}</span>
                                    <button type="button" className="contact-toast-close" onClick={() => setFeedback({ type: "", message: "" })} aria-label="Dismiss notification">
                                        <FiX />
                                    </button>
                                    {feedback.type === "success" && <span className="contact-toast-progress" aria-hidden="true" />}
                                </div>
                            )}
                            <p className="contact-form-privacy">By sending this form, you agree that I can use these details to respond to your inquiry.</p>
                        </form>
                    </div>
                </div>
            </section>

            <footer className="contact-footer"><div className="contact-shell"><span>{name.toUpperCase()}</span><span>Thoughtful conversations. Useful things built together. <FiArrowUpRight /></span></div></footer>
            {profileLoading && <span className="contact-loading-indicator" aria-live="polite">Loading contact details…</span>}
        </main>
    );
}
