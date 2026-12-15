
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import falconLogo from "../assets/falconcode-dark.png";
import { getSocialIcon } from "../utils/socialIcons";
import "./Footer.css";

const API_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const quickLinks = [
    { label: "Home", to: "/home" },
    { label: "Skills", to: "/skill" },
    { label: "Projects", to: "/projects" },
    { label: "Experience", to: "/experience" },
    { label: "Certifications", to: "/certifications" },
    { label: "About", to: "/about" },
    { label: "Contact", to: "/contact" },
];

function Footer() {
    const [profile, setProfile] = useState(null);
    const [socialLinks, setSocialLinks] = useState([]);

    useEffect(() => {
        const controller = new AbortController();

        async function fetchFooterData() {
            try {
                const [profileResponse, socialResponse] =
                    await Promise.all([
                        fetch(`${API_URL}/api/profile`, {
                            headers: { Accept: "application/json" },
                            signal: controller.signal,
                        }),
                        fetch(`${API_URL}/api/social-links`, {
                            headers: { Accept: "application/json" },
                            signal: controller.signal,
                        }),
                    ]);

                if (!profileResponse.ok || !socialResponse.ok) {
                    throw new Error("Failed to load footer data.");
                }

                const [profileResult, socialResult] =
                    await Promise.all([
                        profileResponse.json(),
                        socialResponse.json(),
                    ]);

                if (profileResult.success) {
                    const data = profileResult.data;

                    setProfile(
                        Array.isArray(data)
                            ? data[0] || null
                            : data || null
                    );
                }

                if (socialResult.success) {
                    const data = Array.isArray(socialResult.data)
                        ? socialResult.data
                        : [];

                    setSocialLinks(
                        data.filter(
                            (social) =>
                                social.is_active !== false &&
                                typeof social.url === "string" &&
                                social.url.trim() !== ""
                        )
                    );
                }
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error("Error loading footer:", error);
                }
            }
        }

        fetchFooterData();

        return () => controller.abort();
    }, []);

    const currentYear = new Date().getFullYear();

    function scrollToTop(event) {
        event.preventDefault();
        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    }

    return (
        <footer className="site-footer" id="footer">
            <div className="footer-container">
                <div className="footer-main">

                    {/* Brand and logo */}
                    <div className="footer-brand">
                        <Link
                            to="/home"
                            className="footer-logo"
                            aria-label="Falconcode home"
                            onClick={() =>
                                window.scrollTo({
                                    top: 0,
                                    behavior: "smooth",
                                })
                            }
                        >
                            <img
                                src={falconLogo}
                                alt="Falconcode"
                                className="footer-logo-image"
                            />
                        </Link>

                        <p className="footer-bio">
                            {profile?.short_bio ||
                                "Building modern, responsive, and user-friendly web experiences."}
                        </p>

                        <div className="footer-socials">
                            {socialLinks.map((social) => {
                                const Icon = getSocialIcon(
                                    social.icon || social.platform
                                );

                                return (
                                    <a
                                        key={social.id ?? social.url}
                                        href={social.url}
                                        className="footer-social-link"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={`Visit my ${social.platform || "social"} profile`}
                                        title={
                                            social.username ||
                                            social.platform
                                        }
                                    >
                                        <Icon
                                            size={20}
                                            aria-hidden="true"
                                        />
                                    </a>
                                );
                            })}
                        </div>
                    </div>

                    {/* Quick links */}
                    <div className="footer-column">
                        <h3>Explore</h3>

                        <ul>
                            {quickLinks.map((item) => (
                                <li key={item.to}>
                                    <Link to={item.to}>
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact details */}
                    <div className="footer-column footer-contact">
                        <h3>Contact</h3>

                        {profile?.email && (
                            <a href={`mailto:${profile.email}`}>
                                <span className="footer-contact-label">
                                    Email
                                </span>
                                <span>{profile.email}</span>
                            </a>
                        )}

                        {profile?.phone && (
                            <a
                                href={`tel:${profile.phone.replace(/[\s()-]/g, "")}`}
                            >
                                <span className="footer-contact-label">
                                    Phone
                                </span>
                                <span>{profile.phone}</span>
                            </a>
                        )}

                        {profile?.location && (
                            <div className="footer-location">
                                <span className="footer-contact-label">
                                    Location
                                </span>
                                <span>{profile.location}</span>
                            </div>
                        )}

                        <Link
                            to="/contact"
                            className="footer-contact-cta"
                        >
                            Contact me{" "}
                            <span aria-hidden="true">↗</span>
                        </Link>
                    </div>
                </div>

                <div className="footer-bottom">
                    <p>
                        © {currentYear}{" "}
                        {profile?.full_name || "Falconcode"}.
                        {" "}All rights reserved.
                    </p>

                    <a
                        href="#top"
                        className="footer-back-to-top"
                        onClick={scrollToTop}
                    >
                        Back to top{" "}
                        <span aria-hidden="true">↑</span>
                    </a>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
