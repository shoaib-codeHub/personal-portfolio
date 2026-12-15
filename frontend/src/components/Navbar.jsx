
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import falconLogo from "../assets/falconcode-dark.png";
import "./Navbar.css";

const navItems = [
    { label: "Home", href: "/home" },
    { label: "Skills", href: "/skill" },
    { label: "Projects", href: "/projects" },
    { label: "Experience", href: "/experience" },
    { label: "Certifications", href: "/certifications" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
];

function Navbar() {
    const [open, setOpen] = useState(false);

    const closeMenu = () => setOpen(false);

    return (
        <nav className="navbar" aria-label="Main navigation">
            <Link
                to="/home"
                className="navbar-logo"
                onClick={closeMenu}
                aria-label="Falconcode home"
            >
                <img
                    src={falconLogo}
                    alt="Falconcode"
                />
            </Link>

            <button
                type="button"
                className={`hamburger ${open ? "is-open" : ""}`}
                onClick={() => setOpen((previous) => !previous)}
                aria-label={
                    open ? "Close navigation menu" : "Open navigation menu"
                }
                aria-expanded={open}
                aria-controls="nav-links"
            >
                <span />
                <span />
                <span />
            </button>

            <ul
                id="nav-links"
                className={`navbar-links ${open ? "open" : ""}`}
            >
                {navItems.map((item) => (
                    <li key={item.href}>
                        <NavLink
                            to={item.href}
                            onClick={closeMenu}
                            className={({ isActive }) =>
                                isActive ? "active" : ""
                            }
                        >
                            {item.label}
                        </NavLink>
                    </li>
                ))}
            </ul>
        </nav>
    );
}

export default Navbar;
