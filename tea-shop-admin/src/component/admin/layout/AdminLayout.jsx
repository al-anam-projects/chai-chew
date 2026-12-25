
import { Outlet, useLocation, useNavigate } from "react-router-dom";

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

    let user = null;

    try {
        user = JSON.parse(localStorage.getItem("user") || "null");
    } catch (error) {
        console.error("Unable to read user:", error);
    }

    const pageTitle =
        pageTitles[location.pathname] || "Chai Chew";

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/admin/login", { replace: true });
    };

    return (
        <div className={styles.layout}>

            {/* PERMANENT SIDEBAR */}
            <AdminSidebar
                user={user}
                onLogout={handleLogout}
            />

            {/* MAIN AREA */}
            <div className={styles.mainArea}>

                {/* HEADER */}
                <header className={styles.header}>

                    <div>
                        <h2>{pageTitle}</h2>
                        <p>Welcome to Chai Chew Management</p>
                    </div>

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
