
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Coffee,
    ArrowLeft,
    Phone,
    LockKeyhole,
    Eye,
    EyeOff,
    ArrowRight,
} from "lucide-react";

import { customerLogin } from "../../../services/admin/customerService";
import styles from "./login.module.css";

const Login = () => {
    const navigate = useNavigate();

    const [phoneNumber, setPhoneNumber] = useState("");
    const [pinNumber, setPinNumber] = useState("");
    const [showPin, setShowPin] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // CONTINUE AS GUEST
    const handleGuestContinue = () => {
        localStorage.removeItem("customerToken");
        localStorage.removeItem("customerName");
        localStorage.removeItem("customerPhone");

        sessionStorage.setItem(
            "chaiChewGuest",
            JSON.stringify({ guest: true })
        );

        navigate("/customer/home", { replace: true });
    };

    // CUSTOMER LOGIN
    const handleLogin = async (event) => {
        event.preventDefault();
        setError("");

        const cleanPhone = phoneNumber.trim();
        const cleanPin = pinNumber.trim();

        if (!/^\d{10}$/.test(cleanPhone)) {
            setError("Enter a valid 10-digit phone number.");
            return;
        }

        if (!/^\d{8}$/.test(cleanPin)) {
            setError("Enter your 8-digit PIN.");
            return;
        }

        try {
            setLoading(true);

            const response = await customerLogin({
                phoneNumber: cleanPhone,
                pinNumber: cleanPin,
            });

            const result =
                response?.data?.data ||
                response?.data ||
                response;

            const token =
                result?.token ||
                result?.accessToken ||
                result?.jwtToken;

            if (!token) {
                throw new Error(
                    "Login token was not returned by the server."
                );
            }

            const customerName =
                result?.customerName ||
                result?.name ||
                result?.customer?.customerName ||
                result?.customer?.name ||
                result?.user?.customerName ||
                result?.user?.name;

            const savedPhone =
                result?.phoneNumber ||
                result?.customerPhone ||
                result?.customer?.phoneNumber ||
                result?.user?.phoneNumber ||
                cleanPhone;

            // CLEAR OLD SESSION
            sessionStorage.removeItem("chaiChewGuest");

            localStorage.removeItem("customerToken");
            localStorage.removeItem("customerName");
            localStorage.removeItem("customerPhone");

            // SAVE CUSTOMER SESSION
            localStorage.setItem("customerToken", token);
            localStorage.setItem("customerPhone", savedPhone);

            if (customerName) {
                localStorage.setItem(
                    "customerName",
                    customerName
                );
            }

            // GO TO CUSTOMER HOME
            navigate("/customer/home", { replace: true });

        } catch (err) {
            setError(
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                err?.message ||
                "Login failed. Please check your details."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className={styles.page}>

            <button
                type="button"
                className={styles.backButton}
                onClick={() => navigate("/customer")}
                disabled={loading}
            >
                <ArrowLeft size={17} />
                Back to Welcome
            </button>

            <section className={styles.loginCard}>

                <div className={styles.logo}>
                    <Coffee size={25} />
                </div>

                <h1>Welcome Back!</h1>

                <p>
                    Login to your Chai Chew customer account.
                </p>

                {error && (
                    <div
                        className={styles.error}
                        role="alert"
                    >
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin}>

                    <label htmlFor="phoneNumber">
                        Phone Number
                    </label>

                    <div className={styles.inputBox}>
                        <Phone size={18} />

                        <span>+91</span>

                        <input
                            id="phoneNumber"
                            name="phoneNumber"
                            type="tel"
                            placeholder="Enter mobile number"
                            value={phoneNumber}
                            onChange={(event) =>
                                setPhoneNumber(
                                    event.target.value
                                        .replace(/\D/g, "")
                                        .slice(0, 10)
                                )
                            }
                            inputMode="numeric"
                            maxLength={10}
                            autoComplete="tel-national"
                            required
                            disabled={loading}
                        />
                    </div>

                    <label htmlFor="pinNumber">
                        8-Digit PIN
                    </label>

                    <div className={styles.inputBox}>
                        <LockKeyhole size={18} />

                        <input
                            id="pinNumber"
                            name="pinNumber"
                            type={showPin ? "text" : "password"}
                            placeholder="Enter your PIN"
                            value={pinNumber}
                            onChange={(event) =>
                                setPinNumber(
                                    event.target.value
                                        .replace(/\D/g, "")
                                        .slice(0, 8)
                                )
                            }
                            inputMode="numeric"
                            maxLength={8}
                            autoComplete="current-password"
                            required
                            disabled={loading}
                        />

                        <button
                            type="button"
                            className={styles.eyeButton}
                            onClick={() =>
                                setShowPin((prev) => !prev)
                            }
                            aria-label={
                                showPin ? "Hide PIN" : "Show PIN"
                            }
                            disabled={loading}
                        >
                            {showPin
                                ? <EyeOff size={18} />
                                : <Eye size={18} />
                            }
                        </button>
                    </div>

                    <button
                        className={styles.submitButton}
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? (
                            "Logging in..."
                        ) : (
                            <>
                                Login to Account
                                <ArrowRight size={18} />
                            </>
                        )}
                    </button>

                </form>

                <div className={styles.bottomNote}>
                    <LockKeyhole size={14} />

                    <span>
                        Your account is securely managed by Chai Chew.
                    </span>
                </div>

                <div className={styles.guestDivider}>
                    <span />
                    <small>OR</small>
                    <span />
                </div>

                <button
                    type="button"
                    className={styles.guestLink}
                    onClick={handleGuestContinue}
                    disabled={loading}
                >
                    Continue without login
                    <ArrowRight size={16} />
                </button>

            </section>

            <footer className={styles.footer}>
                © {new Date().getFullYear()} Chai Chew • Good food. Good mood.
            </footer>

        </main>
    );
};

export default Login;
