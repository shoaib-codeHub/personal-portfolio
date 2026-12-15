
import { useState } from "react";
import { Outlet } from "react-router-dom";

import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
export default function AdminLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="admin-container admin-layout">
            <Sidebar
                open={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <div className="admin-main">
                <Header
                    onMenuClick={() => setSidebarOpen(true)}
                />

                <main className="admin-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
