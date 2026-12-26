
import { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";

import {
    LayoutDashboard,
    ClipboardList,
    PlusCircle,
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

const AdminSidebar = ({ user, onLogout, onNavigate }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const isAdmin = user?.role?.toUpperCase() === "ADMIN";

    const menuGroups = useMemo(() => {
        const groups = [
            {
                title: "ORDER MANAGEMENT",
                items: [
                    {
                        label: "All Orders",
                        path: "/admin/orders",
                        icon: ClipboardList,
                    },
                    {
                        label: "Create Order",
                        path: "/admin/orders/create",
                        icon: PlusCircle,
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
            groups.push({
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

        return groups;
    }, [isAdmin]);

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

    const isActive = (path) => {
        if (path === "/admin/orders") {
            return (
                location.pathname === path ||
                location.pathname === "/admin/orders/"
            );
        }

        return location.pathname === path;
    };

    const getActiveGroup = () => {
        const activeGroup = menuGroups.find((group) =>
            group.items.some((item) => isActive(item.path))
        );

        return activeGroup?.title || "";
    };

    const [openGroup, setOpenGroup] = useState(getActiveGroup);

    useEffect(() => {
        const activeGroup = getActiveGroup();

        if (activeGroup) {
            setOpenGroup(activeGroup);
        }
    }, [location.pathname, menuGroups]);

    const handleNavigation = (path) => {
        if (location.pathname !== path) {
            navigate(path);
        }

        onNavigate?.();
    };

    const handleGroupClick = (title) => {
        setOpenGroup((previous) =>
            previous === title ? "" : title
        );
    };

    const renderItems = (items) => (
        <div className={styles.menuItems}>
            {items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);

                return (
                    <button
                        key={item.path}
                        type="button"
                        className={`${styles.menuItem} ${
                            active ? styles.active : ""
                        }`}
                        onClick={() => handleNavigation(item.path)}
                        aria-current={active ? "page" : undefined}
                    >
                        <span className={styles.menuIcon}>
                            <Icon size={19} strokeWidth={1.9} />
                        </span>

                        <span className={styles.menuLabel}>
                            {item.label}
                        </span>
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
                    <Coffee size={27} strokeWidth={2} />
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
                    <UserCircle size={27} />
                </div>

                <div className={styles.userDetails}>
                    <h4>{user?.fullName || "Staff Member"}</h4>

                    <span>
                        {isAdmin ? "Administrator" : "Sub Administrator"}
                    </span>
                </div>

                <span
                    className={styles.onlineIndicator}
                    title="Active"
                />
            </div>

            {/* NAVIGATION */}

            <nav className={styles.navigation}>

                {/* DASHBOARD */}

                <div className={styles.dashboardSection}>
                    <span className={styles.sectionCaption}>
                        MAIN MENU
                    </span>

                    <button
                        type="button"
                        className={`${styles.dashboardItem} ${
                            isActive("/admin/dashboard")
                                ? styles.dashboardActive
                                : ""
                        }`}
                        onClick={() =>
                            handleNavigation("/admin/dashboard")
                        }
                    >
                        <span className={styles.dashboardIcon}>
                            <LayoutDashboard size={21} />
                        </span>

                        <span>Dashboard</span>
                    </button>
                </div>

                {/* MENU GROUPS */}

                {menuGroups.map((group) => {
                    const isOpen = openGroup === group.title;

                    const hasActiveItem = group.items.some((item) =>
                        isActive(item.path)
                    );

                    return (
                        <div
                            className={styles.menuGroup}
                            key={group.title}
                        >
                            <button
                                type="button"
                                className={`${styles.groupButton} ${
                                    hasActiveItem
                                        ? styles.groupActive
                                        : ""
                                }`}
                                onClick={() =>
                                    handleGroupClick(group.title)
                                }
                                aria-expanded={isOpen}
                            >
                                <span>{group.title}</span>

                                <ChevronDown
                                    size={17}
                                    className={`${styles.chevron} ${
                                        isOpen
                                            ? styles.chevronOpen
                                            : ""
                                    }`}
                                />
                            </button>

                            {isOpen && renderItems(group.items)}
                        </div>
                    );
                })}

                {/* ACCOUNT */}

                <div className={styles.accountSection}>
                    <span className={styles.sectionCaption}>
                        ACCOUNT
                    </span>

                    {renderItems(accountItems)}

                    <button
                        type="button"
                        className={`${styles.menuItem} ${styles.logout}`}
                        onClick={() => onLogout?.()}
                    >
                        <span className={styles.menuIcon}>
                            <LogOut size={19} />
                        </span>

                        <span className={styles.menuLabel}>
                            Logout
                        </span>
                    </button>
                </div>
            </nav>

            {/* FOOTER */}

            <div className={styles.sidebarFooter}>
                <div className={styles.footerBrand}>
                    <Coffee size={16} />
                    <span>Chai Chew Admin</span>
                </div>

                <span className={styles.version}>
                    v1.0.0
                </span>
            </div>
        </aside>
    );
};

export default AdminSidebar;
