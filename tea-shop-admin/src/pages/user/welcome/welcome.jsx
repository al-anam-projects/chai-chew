
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Coffee,
    ArrowRight,
    UserRound,
    ShoppingBag,
    Sparkles,
    Clock,
    Leaf,
} from "lucide-react";

import styles from "./welcome.module.css";

const Welcome = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    // CONTINUE AS GUEST
    const handleGuestContinue = () => {
        if (loading) return;

        setLoading(true);

        // Clear previous customer session when choosing guest mode
        localStorage.removeItem("customerToken");
        localStorage.removeItem("customerName");

        // Create guest session
        sessionStorage.setItem(
            "chaiChewGuest",
            JSON.stringify({ guest: true })
        );

        navigate("/customer/home", { replace: true });
    };

    // CUSTOMER LOGIN
    const handleCustomerLogin = () => {
        navigate("/customer/login");
    };

    return (
        <main className={styles.page}>
            <div className={styles.backgroundGlow} />

            {/* HEADER */}
            <header className={styles.header}>
                <div className={styles.brand}>
                    <div className={styles.logo}>
                        <Coffee size={25} />
                    </div>

                    <div className={styles.brandText}>
                        <h2>Chai Chew</h2>
                        <span>TEA • SNACKS • GOOD VIBES</span>
                    </div>
                </div>

                <div className={styles.openStatus}>
                    <span className={styles.statusDot} />
                    Welcome
                </div>
            </header>

            {/* HERO */}
            <section className={styles.hero}>

                {/* HERO CONTENT */}
                <div className={styles.heroContent}>

                    <div className={styles.welcomeTag}>
                        <Sparkles size={14} />
                        FRESHLY MADE, JUST FOR YOU
                    </div>

                    <h1>
                        Your perfect
                        <br />
                        cup of <span>happiness.</span>
                    </h1>

                    <p className={styles.description}>
                        Good tea, tasty bites and unforgettable moments.
                        Explore our menu and order your favourites.
                    </p>

                    {/* ACTION BUTTONS */}
                    <div className={styles.actions}>

                        <button
                            type="button"
                            className={styles.guestButton}
                            onClick={handleGuestContinue}
                            disabled={loading}
                        >
                            <ShoppingBag size={19} />

                            <span>
                                {loading
                                    ? "Opening Menu..."
                                    : "Continue as Guest"}
                            </span>

                            {!loading && (
                                <ArrowRight
                                    size={18}
                                    className={styles.buttonArrow}
                                />
                            )}
                        </button>

                        <button
                            type="button"
                            className={styles.loginButton}
                            onClick={handleCustomerLogin}
                            disabled={loading}
                        >
                            <UserRound size={18} />
                            <span>Customer Login</span>
                        </button>

                    </div>

                    <div className={styles.note}>
                        <Clock size={15} />
                        <span>
                            Quick ordering. No account needed for guest orders.
                        </span>
                    </div>

                </div>

                {/* HERO IMAGE */}
                <div className={styles.heroVisual}>

                    <div className={styles.imageCircle}>
                        <img
                            src="https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=900&auto=format&fit=crop&q=85"
                            alt="Fresh cup of tea"
                            loading="eager"
                        />
                    </div>

                    {/* FLOATING CARD */}
                    <div className={styles.floatingCard}>

                        <span className={styles.floatingIcon}>
                            <Coffee size={19} />
                        </span>

                        <div>
                            <strong>Made with love</strong>
                            <span>Freshness in every sip</span>
                        </div>

                    </div>

                    {/* DECORATION */}
                    <div className={styles.floatingLeaf}>
                        <Leaf size={23} />
                    </div>

                </div>

            </section>

            {/* FEATURES */}
            <section className={styles.features}>

                <div className={styles.featureItem}>
                    <span className={styles.featureIcon}>
                        <Coffee size={19} />
                    </span>

                    <div>
                        <strong>Freshly Prepared</strong>
                        <small>Made when you order</small>
                    </div>
                </div>

                <div className={styles.featureItem}>
                    <span className={styles.featureIcon}>
                        <ShoppingBag size={19} />
                    </span>

                    <div>
                        <strong>Easy Ordering</strong>
                        <small>Browse, choose and order</small>
                    </div>
                </div>

                <div className={styles.featureItem}>
                    <span className={styles.featureIcon}>
                        <Sparkles size={19} />
                    </span>

                    <div>
                        <strong>Made for You</strong>
                        <small>Your favourites await</small>
                    </div>
                </div>

            </section>

            {/* FOOTER */}
            <footer className={styles.footer}>
                <span>
                    © {new Date().getFullYear()} Chai Chew
                </span>

                <span>
                    Good food. Good mood.
                </span>
            </footer>

        </main>
    );
};

export default Welcome;
