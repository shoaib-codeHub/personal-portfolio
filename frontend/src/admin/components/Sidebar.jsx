
import { NavLink, useNavigate } from "react-router-dom";
import {
    LayoutDashboard,
    User,
    Code,
    FolderKanban,
    BriefcaseBusiness,
    Building2,
    Award,
    Share2,
    Settings,
    LogOut,
    X,
} from "lucide-react";

import adminApi from "../services/adminApi";

const menuItems = [
    { title: "Overview", path: "/admin/dashboard", icon: LayoutDashboard },
    { title: "Profile", path: "/admin/profile", icon: User },
    { title: "Skills", path: "/admin/skills", icon: Code },
    { title: "Skill Categories", path: "/admin/skill-categories", icon: Code },
    { title: "Projects", path: "/admin/projects", icon: FolderKanban },
    { title: "Project Features", path: "/admin/project-features", icon: FolderKanban },
    { title: "Experience", path: "/admin/experience", icon: BriefcaseBusiness },
    { title: "Responsibilities", path: "/admin/responsibilities", icon: BriefcaseBusiness },
    { title: "Companies", path: "/admin/companies", icon: Building2 },
    { title: "Certifications", path: "/admin/certifications", icon: Award },
    { title: "Social Links", path: "/admin/social-links", icon: Share2 },
    { title: "Settings", path: "/admin/settings", icon: Settings },
];

export default function Sidebar({ open, onClose }) {
    const navigate = useNavigate();

    async function handleLogout() {
        try {
            await adminApi.post("/api/admin/logout", {});
            navigate("/admin/login", { replace: true });
        } catch (error) {
            console.error("Logout failed:", error);
            alert(error.message || "Unable to log out. Please try again.");
        }
    }

    return (
        <>
            {open && (
                <div
                    className="admin-sidebar-overlay"
                    onClick={onClose}
                />
            )}

            <aside className={`admin-sidebar ${open ? "sidebar-open" : ""}`}>
                <div className="sidebar-brand">
                    <div className="brand-icon">S</div>
                    <div>
                        <h2>Portfolio Admin</h2>
                        <span>Management Panel</span>
                    </div>

                    <button
                        className="sidebar-close"
                        onClick={onClose}
                        aria-label="Close sidebar"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="sidebar-section-title">
                    MAIN MENU
                </div>

                <nav className="sidebar-navigation">
                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === "/admin/dashboard"}
                                className={({ isActive }) =>
                                    `sidebar-link ${isActive ? "active" : ""}`
                                }
                                onClick={onClose}
                            >
                                <Icon size={19} />
                                <span>{item.title}</span>
                            </NavLink>
                        );
                    })}
                </nav>

                <div className="sidebar-bottom">
                    <button
                        className="sidebar-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={19} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>
        </>
    );
}
