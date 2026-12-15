
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Skill from "./pages/Skill";
import Projects from "./pages/Projects";
import Experience from "./pages/Experience";
import Certifications from "./pages/Certifications";
import About from "./pages/About";
import Contact from "./pages/Contact";

// Admin components
import AdminLayout from "./admin/layouts/AdminLayout";
import ProtectedAdminRoute from "./admin/components/ProtectedAdminRoute";
import AdminLogin from "./admin/pages/Login";
import Dashboard from "./admin/pages/Dashboard";
import Records from "./admin/pages/Records";
import Settings from "./admin/pages/Settings";

import "./App.css";

function PublicLayout() {
    return (
        <div className="app">
            <Navbar />

            <main>
                <Routes>
                    <Route
                        path="/"
                        element={<Navigate to="/home" replace />}
                    />

                    <Route path="/home" element={<Home />} />
                    <Route path="/skill" element={<Skill />} />
                    <Route path="/projects" element={<Projects />} />
                    <Route path="/experience" element={<Experience />} />

                    <Route
                        path="/certifications"
                        element={<Certifications />}
                    />

                    <Route path="/about" element={<About />} />
                    <Route path="/contact" element={<Contact />} />

                    <Route
                        path="*"
                        element={<Navigate to="/home" replace />}
                    />
                </Routes>
            </main>

            <Footer />
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public website */}
                <Route path="/*" element={<PublicLayout />} />

                {/* Admin login */}
                <Route
                    path="/admin/login"
                    element={<AdminLogin />}
                />

                {/* Protected admin section */}

                <Route element={<ProtectedAdminRoute />}>
                    <Route path="/admin" element={<AdminLayout />}>
                        <Route
                            index
                            element={<Navigate to="dashboard" replace />}
                        />

                        <Route path="dashboard" element={<Dashboard />} />

                        <Route path="settings" element={<Settings />} />

                        <Route path=":table" element={<Records />} />
                    </Route>
                </Route>


                {/* Protected admin pages */}
                <Route element={<ProtectedAdminRoute />}>
                    <Route
                        path="/admin/dashboard"
                        element={<Dashboard />}
                    />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
