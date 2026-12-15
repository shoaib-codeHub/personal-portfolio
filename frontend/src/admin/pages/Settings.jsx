import { useAdminTheme } from "../context/ThemeContext";
import { Sun, Moon } from "lucide-react";

export default function Settings() {
    const { theme, toggleTheme } = useAdminTheme();

    return (
        <div className="dashboard-page">
            <div className="dashboard-welcome">
                <div>
                    <h2>Settings</h2>
                    <p>Manage your admin dashboard preferences.</p>
                </div>
            </div>

            <div className="admin-card" style={{ padding: 24 }}>
                <h3>Appearance</h3>
                <p className="admin-muted">
                    Choose the appearance of your dashboard.
                </p>

                <button
                    className="admin-button"
                    onClick={toggleTheme}
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        marginTop: 20,
                    }}
                >
                    {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
                    Switch to {theme === "light" ? "Dark" : "Light"} Mode
                </button>

                <p className="admin-muted" style={{ marginTop: 12 }}>
                    Current theme: {theme}
                </p>
            </div>
        </div>
    );
}