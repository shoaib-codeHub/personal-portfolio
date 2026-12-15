import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
    const [theme, setTheme] = useState(() => {
        return localStorage.getItem("admin-theme") || "light";
    });

    useEffect(() => {
        document.documentElement.setAttribute(
            "data-admin-theme",
            theme
        );

        localStorage.setItem("admin-theme", theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme((current) =>
            current === "light" ? "dark" : "light"
        );
    };

    return (
        <ThemeContext.Provider
            value={{ theme, setTheme, toggleTheme }}
        >
            {children}
        </ThemeContext.Provider>
    );
}

export function useAdminTheme() {
    const context = useContext(ThemeContext);

    if (!context) {
        throw new Error(
            "useAdminTheme must be used inside ThemeProvider"
        );
    }

    return context;
}