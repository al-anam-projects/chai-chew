
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
    LayoutDashboard,
    ClipboardList,
    Clock,
    CheckCircle,
    ChefHat,
    PackageCheck,
    XCircle,
    Tags,
    Coffee,
    Users,
    History,
    CreditCard,
    Receipt,
    TrendingUp,
    BarChart3,
    Sparkles,
    BrainCircuit,
    Settings,
    UserCog,
    UserCircle,
    LockKeyhole,
    LogOut,
    ChevronDown,
} from "lucide-react";

import styles from "./AdminSidebar.module.css";

const AdminSidebar = ({ user, onLogout }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const isAdmin = user?.role?.toUpperCase() === "ADMIN";

    const menuGroups = [
        {
            title: "OVERVIEW",
            items: [
                {
                    label: "Dashboard",
                    path: "/admin/dashboard",
                    icon: LayoutDashboard,
                },
            ],
        },
        {
            title: "ORDER MANAGEMENT",
            items: [
                {
                    label: "All Orders",
                    path: "/admin/orders",
                    icon: ClipboardList,
                },
                {
                    label: "New / Pending Orders",
                    path: "/admin/orders/pending",
                    icon: Clock,
                },
                {
                    label: "Accepted Orders",
                    path: "/admin/orders/accepted",
                    icon: CheckCircle,
                },
                {
                    label: "Preparing Orders",
                    path: "/admin/orders/preparing",
                    icon: ChefHat,
                },
                {
                    label: "Ready Orders",
                    path: "/admin/orders/ready",
                    icon: PackageCheck,
                },
                {
                    label: "Completed Orders",
                    path: "/admin/orders/completed",
                    icon: CheckCircle,
                },
                {
                    label: "Cancelled Orders",
                    path: "/admin/orders/cancelled",
                    icon: XCircle,
                },
            ],
        },
        {
            title: "MENU MANAGEMENT",
            items: [
                {
                    label: "Categories",
                    path: "/admin/categories",
                    icon: Tags,
                },
                {
                    label: "Products",
                    path: "/admin/products",
                    icon: Coffee,
                },
            ],
        },
        {
            title: "CUSTOMER MANAGEMENT",
            items: [
                {
                    label: "All Customers",
                    path: "/admin/customers",
                    icon: Users,
                },
                {
                    label: "Customer Order History",
                    path: "/admin/customers/order-history",
                    icon: History,
                },
            ],
        },
        {
            title: "FINANCIAL MANAGEMENT",
            items: [
                {
                    label: "Payments",
                    path: "/admin/payments",
                    icon: CreditCard,
                },
                {
                    label: "Expenses",
                    path: "/admin/expenses",
                    icon: Receipt,
                },
                {
                    label: "Profit Analysis",
                    path: "/admin/profit-analysis",
                    icon: TrendingUp,
                },
            ],
        },
        {
            title: "ANALYTICS & REPORTS",
            items: [
                {
                    label: "Sales Analytics",
                    path: "/admin/analytics/sales",
                    icon: BarChart3,
                },
                {
                    label: "Product Analytics",
                    path: "/admin/analytics/products",
                    icon: Coffee,
                },
                {
                    label: "Customer Analytics",
                    path: "/admin/analytics/customers",
                    icon: Users,
                },
                {
                    label: "Reports",
                    path: "/admin/reports",
                    icon: ClipboardList,
                },
            ],
        },
        {
            title: "AI MANAGEMENT",
            items: [
                {
                    label: "AI Assistant",
                    path: "/admin/ai-assistant",
                    icon: Sparkles,
                },
                {
                    label: "AI Analytics",
                    path: "/admin/ai-analytics",
                    icon: BrainCircuit,
                },
            ],
        },
    ];

    if (isAdmin) {
        menuGroups.push({
            title: "ADMINISTRATION",
            items: [
                {
                    label: "User Management",
                    path: "/admin/users",
                    icon: UserCog,
                },
                {
                    label: "Business Settings",
                    path: "/admin/business-settings",
                    icon: Settings,
                },
            ],
        });
    }

    const accountItems = [
        {
            label: "My Profile",
            path: "/admin/profile",
            icon: UserCircle,
        },
        {
            label: "Change Password",
            path: "/admin/change-password",
            icon: LockKeyhole,
        },
    ];

    // Keep the section containing the current route open
    const getActiveGroup = () => {
        for (const group of menuGroups) {
            if (
                group.items.some(
                    (item) =>
                        location.pathname === item.path ||
                        location.pathname.startsWith(item.path + "/")
                )
            ) {
                return group.title;
            }
        }

        return "";
    };

    const [openGroup, setOpenGroup] = useState(getActiveGroup);

    const handleGroupClick = (groupTitle) => {
        setOpenGroup((previous) =>
            previous === groupTitle ? "" : groupTitle
        );
    };

    const handleNavigation = (path) => {
        navigate(path);
    };

    const isActive = (path) => {
        return (
            location.pathname === path ||
            (path !== "/admin/dashboard" &&
                location.pathname.startsWith(path + "/"))
        );
    };

    const renderItems = (items) => (
        <div className={styles.menuItems}>
            {items.map((item) => {
                const Icon = item.icon;

                return (
                    <button
                        key={item.path}
                        type="button"
                        className={`${styles.menuItem} ${
                            isActive(item.path) ? styles.active : ""
                        }`}
                        onClick={() => handleNavigation(item.path)}
                    >
                        <Icon size={18} />
                        <span>{item.label}</span>
                    </button>
                );
            })}
        </div>
    );

    return (
        <aside className={styles.sidebar}>

            {/* BRAND */}
            <div className={styles.brand}>
                <div className={styles.brandIcon}>
                    <Coffee size={25} />
                </div>

                <div className={styles.brandText}>
                    <h2>CHAI CHEW</h2>
                    <span>SHOP MANAGEMENT</span>
                </div>
            </div>

            <div className={styles.divider} />

            {/* USER INFORMATION */}
            <div className={styles.userInfo}>
                <div className={styles.userAvatar}>
                    <UserCircle size={25} />
                </div>

                <div className={styles.userDetails}>
                    <h4>{user?.fullName || "Staff Member"}</h4>
                    <span>
                        {isAdmin ? "Administrator" : "Sub Administrator"}
                    </span>
                </div>
            </div>

            {/* NAVIGATION */}
            <nav className={styles.navigation}>

                {menuGroups.map((group) => {
                    const isOpen = openGroup === group.title;

                    const hasActiveItem = group.items.some((item) =>
                        isActive(item.path)
                    );

                    // Overview has a direct navigation item
                    if (group.title === "OVERVIEW") {
                        return (
                            <div
                                className={styles.menuGroup}
                                key={group.title}
                            >
                                <h5 className={styles.groupTitle}>
                                    {group.title}
                                </h5>

                                {renderItems(group.items)}
                            </div>
                        );
                    }

                    return (
                        <div
                            className={styles.menuGroup}
                            key={group.title}
                        >
                            <button
                                type="button"
                                className={`${styles.groupButton} ${
                                    hasActiveItem ? styles.groupActive : ""
                                }`}
                                onClick={() =>
                                    handleGroupClick(group.title)
                                }
                            >
                                <span>{group.title}</span>

                                <ChevronDown
                                    size={16}
                                    className={
                                        isOpen ? styles.chevronOpen : ""
                                    }
                                />
                            </button>

                            {isOpen && renderItems(group.items)}
                        </div>
                    );
                })}

                {/* ACCOUNT */}
                <div className={styles.menuGroup}>
                    <h5 className={styles.groupTitle}>ACCOUNT</h5>

                    {renderItems(accountItems)}

                    <button
                        type="button"
                        className={`${styles.menuItem} ${styles.logout}`}
                        onClick={onLogout}
                    >
                        <LogOut size={18} />
                        <span>Logout</span>
                    </button>
                </div>

            </nav>

            {/* FOOTER */}
            <div className={styles.sidebarFooter}>
                <span>Chai Chew Admin</span>
                <span>Version 1.0.0</span>
            </div>

        </aside>
    );
};

export default AdminSidebar;
