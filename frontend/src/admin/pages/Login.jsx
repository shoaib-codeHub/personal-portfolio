
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LockKeyhole, Mail, Eye, EyeOff } from "lucide-react";

const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function AdminLogin() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleLogin(e) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await fetch(
                `${API_URL}/api/admin/login`,
                {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json",
                    },
                    body: JSON.stringify({ email, password }),
                }
            );

            const data = await response.json();

            if (!response.ok || data.success === false) {
                throw new Error(
                    data.message || "Invalid login credentials"
                );
            }

            navigate("/admin/dashboard", { replace: true });
        } catch (err) {
            setError(err.message || "Unable to login");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="admin-container">
            <div className="login-wrapper">
                <form className="login-card" onSubmit={handleLogin}>
                    <div className="login-icon">
                        <LockKeyhole size={28} />
                    </div>

                    <h1>Admin Login</h1>
                    <p>Sign in to manage your portfolio.</p>

                    <label>Email Address</label>
                    <div className="login-input-wrapper">
                        <Mail size={18} />
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            required
                            autoComplete="username"
                        />
                    </div>

                    <label>Password</label>
                    <div className="login-input-wrapper">
                        <input
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            required
                            autoComplete="current-password"
                        />

                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label="Toggle password visibility"
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    {error && <p className="login-error">{error}</p>}

                    <button
                        className="admin-button login-submit"
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Sign In"}
                    </button>
                </form>
            </div>
        </div>
    );
}
