
import { useLocation, useNavigate } from "react-router-dom";
import {
    House,
    Grid2X2,
    ClipboardList,
    UserRound,
} from "lucide-react";

import styles from "./bottombar.module.css";

const CustomerBottomBar = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const tabs = [
        {
            label: "Home",
            path: "/customer/home",
            icon: House,
        },
        {
            label: "Menu",
            path: "/customer/menu",
            icon: Grid2X2,
        },
        {
            label: "Orders",
            path: "/customer/orders",
            icon: ClipboardList,
        },
        {
            label: "Account",
            path: "/customer/account",
            icon: UserRound,
        },
    ];

    const isActive = (path) => {
        if (path === "/customer/home") {
            return location.pathname === path;
        }

        if (path === "/customer/menu") {
            return location.pathname === path;
        }

        if (path === "/customer/orders") {
            return location.pathname.startsWith("/customer/orders");
        }

        return location.pathname === path;
    };

    return (
        <nav className={styles.bottomBar}>
            {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = isActive(tab.path);

                return (
                    <button
                        key={tab.path}
                        type="button"
                        className={`${styles.navItem} ${
                            active ? styles.active : ""
                        }`}
                        onClick={() => navigate(tab.path)}
                        aria-label={tab.label}
                        aria-current={active ? "page" : undefined}
                    >
                        <span className={styles.iconWrapper}>
                            <Icon
                                size={21}
                                strokeWidth={active ? 2.5 : 1.9}
                            />
                        </span>

                        <span className={styles.label}>
                            {tab.label}
                        </span>
                    </button>
                );
            })}
        </nav>
    );
};

export default CustomerBottomBar;
