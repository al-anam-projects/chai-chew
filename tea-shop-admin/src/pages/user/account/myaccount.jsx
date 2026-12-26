
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    UserRound,
    Phone,
    KeyRound,
    Package,
    MapPin,
    Gift,
    LogOut,
    ChevronRight,
    Coffee,
    ShieldCheck,
    Sparkles,
    Store,
    X,
    LockKeyhole,
} from "lucide-react";

import { getMyCustomerProfile } from "../../../services/admin/customerService";
import styles from "./myaccount.module.css";

const Account = () => {
    const navigate = useNavigate();

    const [customerName, setCustomerName] = useState("Customer");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [profileLoading, setProfileLoading] = useState(true);

    const [showPinModal, setShowPinModal] = useState(false);

    const [currentPin, setCurrentPin] = useState("");
    const [newPin, setNewPin] = useState("");
    const [confirmPin, setConfirmPin] = useState("");

    // LOAD CUSTOMER PROFILE
    useEffect(() => {
        const loadCustomerProfile = async () => {
            const token = localStorage.getItem("customerToken");

            if (!token) {
                setIsLoggedIn(false);
                setProfileLoading(false);
                return;
            }

            setIsLoggedIn(true);

            // SHOW CACHED PROFILE FIRST
            setCustomerName(
                localStorage.getItem("customerName") || "Customer"
            );

            setPhoneNumber(
                localStorage.getItem("customerPhone") || ""
            );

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
                setProfileLoading(false);
            }
        };

        loadCustomerProfile();
    }, []);

    // LOGOUT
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

    // CHANGE PIN VALIDATION
    const handleChangePin = (event) => {
        event.preventDefault();

        if (!/^\d{8}$/.test(currentPin)) {
            alert("Enter your current 8-digit PIN.");
            return;
        }

        if (!/^\d{8}$/.test(newPin)) {
            alert("New PIN must contain exactly 8 digits.");
            return;
        }

        if (newPin !== confirmPin) {
            alert("New PIN and confirm PIN do not match.");
            return;
        }

        if (currentPin === newPin) {
            alert("New PIN must be different from current PIN.");
            return;
        }

        alert(
            "PIN validation completed. Backend Change PIN API is not connected yet."
        );
    };

    const closePinModal = () => {
        setShowPinModal(false);
        setCurrentPin("");
        setNewPin("");
        setConfirmPin("");
    };

    // GUEST ACCOUNT
    if (!isLoggedIn && !profileLoading) {
        return (
            <div className={styles.accountPage}>

                <div className={styles.pageHeading}>
                    <span className={styles.eyebrow}>
                        CHAI CHEW
                    </span>

                    <h1>My Account</h1>

                    <p>Your personal space at Chai Chew.</p>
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

    return (
        <div className={styles.accountPage}>

            {/* PAGE HEADING */}
            <div className={styles.pageHeading}>
                <span className={styles.eyebrow}>
                    ☕ CHAI CHEW
                </span>

                <h1>My Account</h1>

                <p>Manage your account and enjoy your visits.</p>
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

            {/* ACCOUNT SETTINGS */}
            <section className={styles.section}>
                <div className={styles.sectionHeading}>
                    <h3>Account Settings</h3>
                    <span>Manage your security</span>
                </div>

                <button
                    className={styles.menuItem}
                    onClick={() => setShowPinModal(true)}
                >
                    <div className={`${styles.menuIcon} ${styles.brownIcon}`}>
                        <KeyRound size={19} />
                    </div>

                    <div className={styles.menuText}>
                        <strong>Change PIN</strong>
                        <span>Update your account PIN</span>
                    </div>

                    <ChevronRight size={19} className={styles.chevron} />
                </button>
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
                        <span>View your previous orders and bills</span>
                    </div>

                    <ChevronRight size={19} className={styles.chevron} />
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
                        <span>Check your active order status</span>
                    </div>

                    <ChevronRight size={19} className={styles.chevron} />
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
                </div>

                <Coffee size={25} className={styles.visitCoffee} />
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

            {/* CHANGE PIN MODAL */}
            {showPinModal && (
                <div
                    className={styles.modalOverlay}
                    onClick={closePinModal}
                >
                    <div
                        className={styles.pinModal}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className={styles.modalHeader}>
                            <div>
                                <span className={styles.eyebrow}>
                                    ACCOUNT SECURITY
                                </span>

                                <h2>Change PIN</h2>

                                <p>
                                    Update your 8-digit account PIN.
                                </p>
                            </div>

                            <button
                                className={styles.closeButton}
                                onClick={closePinModal}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleChangePin}>
                            <label>Current PIN</label>

                            <div className={styles.pinInput}>
                                <LockKeyhole size={17} />

                                <input
                                    type="password"
                                    inputMode="numeric"
                                    maxLength={8}
                                    value={currentPin}
                                    onChange={(event) =>
                                        setCurrentPin(
                                            event.target.value.replace(/\D/g, "")
                                        )
                                    }
                                    placeholder="Enter current PIN"
                                    required
                                />
                            </div>

                            <label>New PIN</label>

                            <div className={styles.pinInput}>
                                <KeyRound size={17} />

                                <input
                                    type="password"
                                    inputMode="numeric"
                                    maxLength={8}
                                    value={newPin}
                                    onChange={(event) =>
                                        setNewPin(
                                            event.target.value.replace(/\D/g, "")
                                        )
                                    }
                                    placeholder="Enter new 8-digit PIN"
                                    required
                                />
                            </div>

                            <label>Confirm New PIN</label>

                            <div className={styles.pinInput}>
                                <ShieldCheck size={17} />

                                <input
                                    type="password"
                                    inputMode="numeric"
                                    maxLength={8}
                                    value={confirmPin}
                                    onChange={(event) =>
                                        setConfirmPin(
                                            event.target.value.replace(/\D/g, "")
                                        )
                                    }
                                    placeholder="Confirm new PIN"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className={styles.primaryButton}
                            >
                                Update PIN
                                <ChevronRight size={18} />
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Account;
