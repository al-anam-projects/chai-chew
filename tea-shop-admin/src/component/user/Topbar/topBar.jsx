

import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
    Menu,
    X,
    ShoppingBag,
    Home,
    UserRound,
    Receipt,
    History,
    Wallet,
    Repeat2,
    LogOut,
    ChevronRight,
    Coffee,
    ClipboardList,
} from "lucide-react";

import styles from "./topBar.module.css";

const CustomerTopBar = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [menuOpen, setMenuOpen] = useState(false);
    const [isGuest, setIsGuest] = useState(false);
    const [cartCount, setCartCount] = useState(0);

    const customerName =
        localStorage.getItem("customerName") || "Customer";

    useEffect(() => {
        const updateCustomerState = () => {
            const guestSession = sessionStorage.getItem("chaiChewGuest");
            const customerToken = localStorage.getItem("customerToken");

            setIsGuest(Boolean(guestSession) && !customerToken);
        };

        const updateCartCount = () => {
            try {
                const cart = JSON.parse(
                    localStorage.getItem("chaiChewCart") || "[]"
                );

                const count = Array.isArray(cart)
                    ? cart.reduce(
                          (total, item) =>
                              total + Number(item.quantity || 0),
                          0
                      )
                    : 0;

                setCartCount(count);
            } catch {
                setCartCount(0);
            }
        };

        updateCustomerState();
        updateCartCount();
        setMenuOpen(false);

        window.addEventListener(
            "chaiChewCartUpdated",
            updateCartCount
        );

        window.addEventListener("storage", updateCartCount);

        return () => {
            window.removeEventListener(
                "chaiChewCartUpdated",
                updateCartCount
            );

            window.removeEventListener("storage", updateCartCount);
        };
    }, [location.pathname]);

    const goTo = (path) => {
        setMenuOpen(false);
        navigate(path);
    };

    const handleLogout = () => {
        localStorage.removeItem("customerToken");
        localStorage.removeItem("customerName");
        sessionStorage.removeItem("chaiChewGuest");

        setMenuOpen(false);
        navigate("/customer", { replace: true });
    };

    const handleGuestExit = () => {
        sessionStorage.removeItem("chaiChewGuest");

        setMenuOpen(false);
        navigate("/customer", { replace: true });
    };

    return (
        <>
            <header className={styles.topbar}>
                <div className={styles.topbarInner}>
                    <button
                        type="button"
                        className={styles.iconButton}
                        onClick={() => setMenuOpen(true)}
                        aria-label="Open customer menu"
                    >
                        <Menu size={23} />
                    </button>

                    <button
                        type="button"
                        className={styles.brand}
                        onClick={() => goTo("/customer/home")}
                        aria-label="Chai Chew home"
                    >
                        <span className={styles.brandIcon}>
                            <Coffee size={19} />
                        </span>

                        <span className={styles.brandText}>
                            <span className={styles.brandName}>
                                CHAI CHEW
                            </span>

                            <span className={styles.brandSubtitle}>
                                TEA • SNACKS • GOOD VIBES
                            </span>
                        </span>
                    </button>

                    <button
                        type="button"
                        className={`${styles.iconButton} ${styles.cartIconButton}`}
                        onClick={() => goTo("/customer/cart")}
                        aria-label={`Shopping cart with ${cartCount} items`}
                    >
                        <ShoppingBag size={22} />

                        {cartCount > 0 && (
                            <span className={styles.cartBadge}>
                                {cartCount > 99 ? "99+" : cartCount}
                            </span>
                        )}
                    </button>
                </div>
            </header>

            {menuOpen && (
                <div
                    className={styles.backdrop}
                    onClick={() => setMenuOpen(false)}
                />
            )}

            <aside
                className={`${styles.drawer} ${
                    menuOpen ? styles.drawerOpen : ""
                }`}
                aria-hidden={!menuOpen}
            >
                <div className={styles.drawerHeader}>
                    <div className={styles.drawerBrand}>
                        <div className={styles.drawerLogo}>
                            <Coffee size={21} />
                        </div>

                        <div>
                            <h2>CHAI CHEW</h2>
                            <p>Customer Menu</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        className={styles.closeButton}
                        onClick={() => setMenuOpen(false)}
                        aria-label="Close menu"
                    >
                        <X size={22} />
                    </button>
                </div>

                <div className={styles.profileCard}>
                    <div className={styles.profileAvatar}>
                        <UserRound size={24} />
                    </div>

                    <div className={styles.profileInfo}>
                        <span className={styles.profileLabel}>
                            {isGuest ? "Welcome" : "Your Account"}
                        </span>

                        <strong>
                            {isGuest ? "Guest User" : customerName}
                        </strong>

                        <span className={styles.profileStatus}>
                            {isGuest
                                ? "Ordering as guest"
                                : "Chai Chew Customer"}
                        </span>
                    </div>
                </div>

                <div className={styles.menuSection}>
                    <span className={styles.sectionTitle}>
                        MAIN MENU
                    </span>

                    <button
                        type="button"
                        className={styles.menuItem}
                        onClick={() => goTo("/customer/home")}
                    >
                        <Home size={19} />
                        <span>Home</span>
                        <ChevronRight size={17} />
                    </button>

                    {isGuest ? (
                        <button
                            type="button"
                            className={styles.menuItem}
                            onClick={() => goTo("/customer/orders/current")}
                        >
                            <ClipboardList size={19} />
                            <span>Track Current Order</span>
                            <ChevronRight size={17} />
                        </button>
                    ) : (
                        <>
                            <button
                                type="button"
                                className={styles.menuItem}
                                onClick={() => goTo("/customer/orders")}
                            >
                                <Receipt size={19} />
                                <span>My Orders</span>
                                <ChevronRight size={17} />
                            </button>

                            <button
                                type="button"
                                className={styles.menuItem}
                                onClick={() => goTo("/customer/history")}
                            >
                                <History size={19} />
                                <span>Order History</span>
                                <ChevronRight size={17} />
                            </button>

                            <button
                                type="button"
                                className={styles.menuItem}
                                onClick={() => goTo("/customer/spending")}
                            >
                                <Wallet size={19} />
                                <span>Amount Spent</span>
                                <ChevronRight size={17} />
                            </button>

                            <button
                                type="button"
                                className={styles.menuItem}
                                onClick={() => goTo("/customer/orders")}
                            >
                                <Repeat2 size={19} />
                                <span>Reorder</span>
                                <ChevronRight size={17} />
                            </button>
                        </>
                    )}
                </div>

                <div className={styles.drawerFooter}>
                    {isGuest ? (
                        <>
                            <button
                                type="button"
                                className={styles.loginButton}
                                onClick={() => goTo("/customer/login")}
                            >
                                <UserRound size={18} />
                                Login to Your Account
                            </button>

                            <button
                                type="button"
                                className={styles.logoutButton}
                                onClick={handleGuestExit}
                            >
                                <LogOut size={18} />
                                Exit Guest Mode
                            </button>
                        </>
                    ) : (
                        <button
                            type="button"
                            className={styles.logoutButton}
                            onClick={handleLogout}
                        >
                            <LogOut size={18} />
                            Logout
                        </button>
                    )}

                    <p className={styles.footerText}>
                        Made with love at Chai Chew
                    </p>
                </div>
            </aside>
        </>
    );
};

export default CustomerTopBar;

