
import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";

import AdminSidebar from "../sidebar/AdminSidebar";
import styles from "./AdminLayout.module.css";

const pageTitles = {
    "/admin/dashboard": "Dashboard",

    "/admin/orders": "All Orders",
    "/admin/orders/pending": "New / Pending Orders",
    "/admin/orders/accepted": "Accepted Orders",
    "/admin/orders/preparing": "Preparing Orders",
    "/admin/orders/ready": "Ready Orders",
    "/admin/orders/completed": "Completed Orders",
    "/admin/orders/cancelled": "Cancelled Orders",

    "/admin/categories": "Categories",
    "/admin/products": "Products",

    "/admin/customers": "All Customers",
    "/admin/customers/order-history": "Customer Order History",

    "/admin/payments": "Payments",
    "/admin/expenses": "Expenses",
    "/admin/profit-analysis": "Profit Analysis",

    "/admin/analytics/sales": "Sales Analytics",
    "/admin/analytics/products": "Product Analytics",
    "/admin/analytics/customers": "Customer Analytics",
    "/admin/reports": "Reports",

    "/admin/ai-assistant": "AI Assistant",
    "/admin/ai-analytics": "AI Analytics",

    "/admin/users": "User Management",
    "/admin/business-settings": "Business Settings",

    "/admin/profile": "My Profile",
    "/admin/change-password": "Change Password",
};

const AdminLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [user, setUser] = useState(null);
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

    // Load logged-in user
    useEffect(() => {
        try {
            const storedUser = JSON.parse(
                localStorage.getItem("user") || "null"
            );

            setUser(storedUser);
        } catch (error) {
            console.error("Unable to read user:", error);
            setUser(null);
        }
    }, []);

    // Close mobile drawer whenever route changes
    useEffect(() => {
        setMobileSidebarOpen(false);
    }, [location.pathname]);

    // Prevent background scrolling while mobile drawer is open
    useEffect(() => {
        if (mobileSidebarOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }

        return () => {
            document.body.style.overflow = "";
        };
    }, [mobileSidebarOpen]);

    // Close drawer with Escape key
    useEffect(() => {
        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setMobileSidebarOpen(false);
            }
        };

        window.addEventListener("keydown", handleEscape);

        return () => {
            window.removeEventListener("keydown", handleEscape);
        };
    }, []);

    const pageTitle =
        pageTitles[location.pathname] || "Chai Chew";

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setUser(null);
        setMobileSidebarOpen(false);

        navigate("/admin/login", { replace: true });
    };

    const closeMobileSidebar = () => {
        setMobileSidebarOpen(false);
    };

    return (
        <div className={styles.layout}>

            {/* MOBILE DRAWER OVERLAY */}
            <div
                className={`${styles.sidebarOverlay} ${
                    mobileSidebarOpen ? styles.overlayVisible : ""
                }`}
                onClick={closeMobileSidebar}
                aria-hidden="true"
            />

            {/* SIDEBAR */}
            <div
                className={`${styles.sidebarDrawer} ${
                    mobileSidebarOpen ? styles.sidebarDrawerOpen : ""
                }`}
            >
                <AdminSidebar
                    user={user}
                    onLogout={handleLogout}
                    onNavigate={closeMobileSidebar}
                />
            </div>

            {/* MAIN AREA */}
            <div className={styles.mainArea}>

                {/* HEADER */}
                <header className={styles.header}>

                    <div className={styles.headerLeft}>

                        {/* MOBILE MENU BUTTON */}
                        <button
                            type="button"
                            className={styles.menuButton}
                            onClick={() =>
                                setMobileSidebarOpen((previous) => !previous)
                            }
                            aria-label={
                                mobileSidebarOpen
                                    ? "Close navigation menu"
                                    : "Open navigation menu"
                            }
                            aria-expanded={mobileSidebarOpen}
                        >
                            {mobileSidebarOpen ? (
                                <X size={21} />
                            ) : (
                                <Menu size={21} />
                            )}
                        </button>

                        <div className={styles.pageHeading}>
                            <h2>{pageTitle}</h2>
                            <p>Welcome to Chai Chew Management</p>
                        </div>

                    </div>

                    {/* HEADER USER */}
                    <div className={styles.headerUser}>
                        <span>
                            {user?.fullName || "Staff Member"}
                        </span>

                        <small>
                            {user?.role === "ADMIN"
                                ? "Administrator"
                                : "Sub Administrator"}
                        </small>
                    </div>

                </header>

                {/* PAGE CONTENT */}
                <main className={styles.pageContent}>
                    <Outlet />
                </main>

            </div>

        </div>
    );
};

export default AdminLayout;
