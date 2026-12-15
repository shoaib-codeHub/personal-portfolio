
import { useEffect, useState } from "react";
import {
    FolderKanban,
    Code,
    Award,
    BriefcaseBusiness,
    Building2,
    Share2,
    RefreshCw,
} from "lucide-react";

import adminApi from "../services/adminApi";

const statistics = [
    {
        title: "Total Projects",
        key: "projects",
        description: "Portfolio projects",
        icon: FolderKanban,
    },
    {
        title: "Total Skills",
        key: "skills",
        description: "Technical skills",
        icon: Code,
    },
    {
        title: "Certifications",
        key: "certifications",
        description: "Completed courses",
        icon: Award,
    },
    {
        title: "Work Experience",
        key: "experience",
        description: "Experience records",
        icon: BriefcaseBusiness,
    },
    {
        title: "Companies",
        key: "companies",
        description: "Company records",
        icon: Building2,
    },
    {
        title: "Social Links",
        key: "socialLinks",
        description: "Connected profiles",
        icon: Share2,
    },
];

const initialStats = {
    projects: 0,
    skills: 0,
    certifications: 0,
    experience: 0,
    companies: 0,
    socialLinks: 0,
};

export default function Dashboard() {
    const [stats, setStats] = useState(initialStats);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function fetchStats() {
        setLoading(true);
        setError("");

        try {
            const response = await adminApi.get(
                "/api/admin/dashboard/stats"
            );

            if (!response.success || !response.data) {
                throw new Error("Invalid dashboard response");
            }

            setStats(response.data);
        } catch (err) {
            setError(err.message || "Unable to load statistics");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchStats();
    }, []);

    return (
        <div className="dashboard-page">
            <div className="dashboard-welcome">
                <div>
                    <h2>Welcome back!</h2>
                    <p>
                        Here's an overview of your portfolio management.
                    </p>
                </div>

                <button
                    className="admin-button refresh-button"
                    onClick={fetchStats}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    {loading ? "Loading..." : "Refresh"}
                </button>
            </div>

            {error && (
                <div className="dashboard-error">
                    {error}
                </div>
            )}

            <section className="dashboard-stats">
                {statistics.map((item) => {
                    const Icon = item.icon;

                    return (
                        <div className="stat-card" key={item.key}>
                            <div className="stat-card-top">
                                <div className="stat-icon">
                                    <Icon size={22} />
                                </div>
                            </div>

                            <h3>
                                {loading ? "..." : stats[item.key] ?? 0}
                            </h3>

                            <strong>{item.title}</strong>
                            <p>{item.description}</p>
                        </div>
                    );
                })}
            </section>
        </div>
    );
}
