import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ProtectedAdminRoute() {
    const [authenticated, setAuthenticated] = useState(false);
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        let active = true;

        async function checkSession() {
            try {
                const response = await fetch(
                    `${API_URL}/api/admin/session`,
                    {
                        method: "GET",
                        credentials: "include",
                        headers: {
                            Accept: "application/json",
                        },
                    }
                );

                if (active) {
                    setAuthenticated(response.ok);
                }
            } catch (error) {
                console.error("Session verification failed:", error);

                if (active) {
                    setAuthenticated(false);
                }
            } finally {
                if (active) {
                    setChecking(false);
                }
            }
        }

        checkSession();

        return () => {
            active = false;
        };
    }, []);

    if (checking) {
        return (
            <div className="admin-container">
                <p>Verifying admin session...</p>
            </div>
        );
    }

    return authenticated
        ? <Outlet />
        : <Navigate to="/admin/login" replace />;
}