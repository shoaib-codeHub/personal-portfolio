
import { Menu, Sun, Moon } from "lucide-react";
import { useAdminTheme } from "../context/ThemeContext";

export default function Header({ onMenuClick }) {
    const { theme, toggleTheme } = useAdminTheme();

    return (
        <header className="admin-header">
            <div className="header-left">
                <button
                    className="icon-button mobile-menu-button"
                    onClick={onMenuClick}
                    aria-label="Open navigation"
                >
                    <Menu size={21} />
                </button>

                <div>
                    <h1>Dashboard</h1>
                    <p>Manage your portfolio content</p>
                </div>
            </div>

            <div className="header-right">
                <button
                    className="icon-button theme-toggle"
                    onClick={toggleTheme}
                    title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
                    aria-label="Toggle theme"
                >
                    {theme === "light"
                        ? <Moon size={20} />
                        : <Sun size={20} />
                    }
                </button>

                <div className="admin-user">
                    <div className="admin-avatar">A</div>
                    <div className="admin-user-info">
                        <strong>Administrator</strong>
                        <span>Admin Account</span>
                    </div>
                </div>
            </div>
        </header>
    );
}
