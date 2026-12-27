
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    UserRound,
    Phone,
    Package,
    MapPin,
    Gift,
    LogOut,
    ChevronRight,
    Coffee,
    ShieldCheck,
    Sparkles,
    Store,
} from "lucide-react";

import { getMyCustomerProfile } from "../../../services/admin/customerService";
import styles from "./myaccount.module.css";

const Account = () => {
    const navigate = useNavigate();

    const [customerName, setCustomerName] = useState("Customer");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [profileLoading, setProfileLoading] = useState(true);

    // =========================================
    // LOAD CUSTOMER PROFILE
    // =========================================

    useEffect(() => {
        let isMounted = true;

        const loadCustomerProfile = async () => {
            const token = localStorage.getItem("customerToken");

            if (!token) {
                if (isMounted) {
                    setIsLoggedIn(false);
                    setProfileLoading(false);
                }
                return;
            }

            if (isMounted) {
                setIsLoggedIn(true);

                // Show cached profile first.
                setCustomerName(
                    localStorage.getItem("customerName") || "Customer"
                );

                setPhoneNumber(
                    localStorage.getItem("customerPhone") || ""
                );
            }

            try {
                const response = await getMyCustomerProfile();

                const profile =
                    response?.data?.data ||
                    response?.data ||
                    response;

                const customer =
                    profile?.customer ||
                    profile?.user ||
                    profile;

                const name =
                    customer?.customerName ||
                    customer?.name;

                const phone =
                    customer?.phoneNumber ||
                    customer?.customerPhone ||
                    customer?.phone;

                if (!isMounted) return;

                if (name) {
                    setCustomerName(name);
                    localStorage.setItem("customerName", name);
                }

                if (phone) {
                    setPhoneNumber(phone);
                    localStorage.setItem("customerPhone", phone);
                }

            } catch (error) {
                console.error(
                    "Failed to load customer profile:",
                    error
                );
            } finally {
                if (isMounted) {
                    setProfileLoading(false);
                }
            }
        };

        loadCustomerProfile();

        return () => {
            isMounted = false;
        };
    }, []);

    // =========================================
    // LOGOUT
    // =========================================

    const handleLogout = () => {
        const confirmed = window.confirm(
            "Are you sure you want to logout?"
        );

        if (!confirmed) return;

        localStorage.removeItem("customerToken");
        localStorage.removeItem("customerName");
        localStorage.removeItem("customerPhone");

        sessionStorage.removeItem("chaiChewGuest");

        navigate("/customer", { replace: true });
    };

    // =========================================
    // GUEST ACCOUNT
    // =========================================

    if (!isLoggedIn && !profileLoading) {
        return (
            <div className={styles.accountPage}>

                <div className={styles.pageHeading}>
                    <span className={styles.eyebrow}>
                        CHAI CHEW
                    </span>

                    <h1>My Account</h1>

                    <p>
                        Your personal space at Chai Chew.
                    </p>
                </div>

                <div className={styles.guestCard}>

                    <div className={styles.guestIcon}>
                        <UserRound size={34} />
                    </div>

                    <h2>Welcome, Guest!</h2>

                    <p>
                        Login to access your profile, orders,
                        rewards and more.
                    </p>

                    <button
                        className={styles.primaryButton}
                        onClick={() => navigate("/customer/login")}
                    >
                        Login to Your Account
                        <ChevronRight size={18} />
                    </button>

                    <button
                        className={styles.secondaryButton}
                        onClick={() =>
                            navigate("/customer/orders/current")
                        }
                    >
                        <Package size={17} />
                        Track Current Order
                    </button>

                </div>

                <div className={styles.guestRewards}>

                    <Gift size={22} />

                    <div>
                        <h3>My Rewards</h3>

                        <p>
                            Login to explore upcoming rewards
                            and special benefits.
                        </p>
                    </div>

                    <span>Coming Soon</span>

                </div>

            </div>
        );
    }

    // =========================================
    // LOADING
    // =========================================

    if (profileLoading) {
        return (
            <div className={styles.accountPage}>

                <div className={styles.loadingState}>
                    <Coffee size={25} />

                    <p>Loading your account...</p>
                </div>

            </div>
        );
    }

    // =========================================
    // CUSTOMER ACCOUNT
    // =========================================

    return (
        <div className={styles.accountPage}>

            {/* PAGE HEADING */}

            <div className={styles.pageHeading}>

                <span className={styles.eyebrow}>
                    ☕ CHAI CHEW
                </span>

                <h1>My Account</h1>

                <p>
                    Manage your account and enjoy your visits.
                </p>

            </div>

            {/* CUSTOMER PROFILE */}

            <section className={styles.profileCard}>

                <div className={styles.profileTop}>

                    <div className={styles.avatar}>
                        <UserRound size={30} />
                    </div>

                    <div className={styles.profileInfo}>

                        <span className={styles.memberLabel}>
                            <ShieldCheck size={13} />
                            CUSTOMER ACCOUNT
                        </span>

                        <h2>{customerName}</h2>

                        <div className={styles.phoneInfo}>
                            <Phone size={14} />

                            <span>
                                {phoneNumber || "Phone number unavailable"}
                            </span>
                        </div>

                    </div>

                </div>

                <div className={styles.profileFooter}>
                    <span>Welcome to Chai Chew!</span>
                    <Coffee size={19} />
                </div>

            </section>

            {/* PIN INFORMATION */}

            <section className={styles.section}>

                <div className={styles.sectionHeading}>
                    <h3>Account Security</h3>
                    <span>Keep your account secure</span>
                </div>

                <div className={styles.menuItem}>

                    <div className={`${styles.menuIcon} ${styles.brownIcon}`}>
                        <ShieldCheck size={19} />
                    </div>

                    <div className={styles.menuText}>
                        <strong>PIN Management</strong>

                        <span>
                            To change your account PIN, please visit
                            the Chai Chew branch.
                        </span>
                    </div>

                </div>

            </section>

            {/* ORDERS */}

            <section className={styles.section}>

                <div className={styles.sectionHeading}>
                    <h3>My Orders</h3>
                    <span>Your order activity</span>
                </div>

                <button
                    className={styles.menuItem}
                    onClick={() => navigate("/customer/orders")}
                >

                    <div className={`${styles.menuIcon} ${styles.orangeIcon}`}>
                        <Package size={19} />
                    </div>

                    <div className={styles.menuText}>
                        <strong>Order History</strong>

                        <span>
                            View your previous orders and bills
                        </span>
                    </div>

                    <ChevronRight
                        size={19}
                        className={styles.chevron}
                    />

                </button>

                <button
                    className={styles.menuItem}
                    onClick={() =>
                        navigate("/customer/orders/current")
                    }
                >

                    <div className={`${styles.menuIcon} ${styles.greenIcon}`}>
                        <MapPin size={19} />
                    </div>

                    <div className={styles.menuText}>
                        <strong>Current Order Tracking</strong>

                        <span>
                            Check your active order status
                        </span>
                    </div>

                    <ChevronRight
                        size={19}
                        className={styles.chevron}
                    />

                </button>

            </section>

            {/* REWARDS */}

            <section className={styles.rewardCard}>

                <div className={styles.rewardTop}>

                    <div className={styles.rewardIcon}>
                        <Gift size={24} />
                    </div>

                    <span className={styles.comingSoon}>
                        COMING SOON
                    </span>

                </div>

                <h3>My Rewards</h3>

                <p>
                    Something special is brewing! Soon you can
                    enjoy reward points, visit bonuses, special
                    offers and exclusive customer benefits.
                </p>

                <div className={styles.rewardFeatures}>

                    <span>
                        <Sparkles size={14} />
                        Reward Points
                    </span>

                    <span>
                        <Gift size={14} />
                        Special Offers
                    </span>

                </div>

            </section>

            {/* VISIT SHOP */}

            <section className={styles.visitCard}>

                <div className={styles.visitIcon}>
                    <Store size={23} />
                </div>

                <div className={styles.visitContent}>

                    <h3>Visit Chai Chew</h3>

                    <p>
                        Drop by for your favourite tea, snacks
                        and fresh moments.
                    </p>

                    <p>
                        Visit our branch for assistance with
                        account PIN changes.
                    </p>

                </div>

                <Coffee
                    size={25}
                    className={styles.visitCoffee}
                />

            </section>

            {/* LOGOUT */}

            <button
                className={styles.logoutButton}
                onClick={handleLogout}
            >
                <LogOut size={19} />
                Logout
            </button>

            <p className={styles.footerText}>
                FRESHLY MADE · SERVED WITH LOVE
            </p>

        </div>
    );
};

export default Account;
