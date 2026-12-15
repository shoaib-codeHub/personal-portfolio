import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Profile from "../assets/profile.jpeg";
import "./Hero.css";

const API_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const Hero = () => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        const getProfile = async () => {
            try {
                const response = await fetch(`${API_URL}/api/profile`, {
                    headers: {
                        Accept: "application/json",
                    },
                    signal: controller.signal,
                });

                const contentType =
                    response.headers.get("content-type") || "";

                if (!contentType.includes("application/json")) {
                    throw new Error(
                        "Invalid server response. Check your backend URL."
                    );
                }

                const result = await response.json();

                if (!response.ok || result.success === false) {
                    throw new Error(
                        result.message || "Failed to load profile."
                    );
                }

                const profiles = Array.isArray(result.data)
                    ? result.data
                    : result.data
                      ? [result.data]
                      : [];

                if (profiles.length === 0) {
                    throw new Error("No profile information found.");
                }

                setProfile(profiles[0]);
            } catch (err) {
                if (err.name !== "AbortError") {
                    console.error("Profile fetch error:", err);
                    setError(
                        err.message || "Unable to load profile."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        getProfile();

        return () => controller.abort();
    }, []);

    if (loading) {
        return (
            <section className="hero-container" id="home">
                <p>Loading profile...</p>
            </section>
        );
    }

    if (error || !profile) {
        return (
            <section className="hero-container" id="home">
                <p role="alert">
                    {error || "Unable to load profile information."}
                </p>
            </section>
        );
    }

    return (
        <section className="hero-container" id="home">
            <div className="hero-content">
                <p className="hero-greeting">Hello, I'm</p>

                <h1>{profile.full_name}</h1>

                <h2>{profile.professional_title}</h2>

                {profile.short_bio && (
                    <p className="hero-description">
                        {profile.short_bio}
                    </p>
                )}

                <div className="hero-buttons">
                    <Link
                        to="/projects"
                        className="hero-btn primary-btn"
                    >
                        View Projects
                    </Link>

                    <Link
                        to="/contact"
                        className="hero-btn secondary-btn"
                    >
                        Contact Me
                    </Link>
                </div>
            </div>

            <div className="hero-image">
                <img
                    src={profile.profile_image_url || Profile}
                    alt={profile.full_name || "Profile"}
                    onError={(event) => {
                        if (
                            event.currentTarget.src !== Profile
                        ) {
                            event.currentTarget.src = Profile;
                        }
                    }}
                />
            </div>
        </section>
    );
};

export default Hero;