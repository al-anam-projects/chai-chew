
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Coffee,
    Eye,
    EyeOff,
    Mail,
    Lock,
    Phone,
    ShieldCheck,
    ArrowRight,
    Leaf,
} from "lucide-react";

import authService from "../../../services/admin/authService";
import styles from "./Login.module.css";

function Login() {
    const navigate = useNavigate();

    const [loginType, setLoginType] = useState("password");

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [pinNumber, setPinNumber] = useState("");

    const [showSecret, setShowSecret] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // LOGIN HANDLER
    const handleLogin = async (e) => {
        e.preventDefault();

        if (loading) return;

        setError("");

        // Validate inputs
        if (loginType === "password") {
            if (!email.trim() || !password) {
                setError("Please enter your email and password.");
                return;
            }
        } else {
            if (!phoneNumber.trim() || !pinNumber) {
                setError("Please enter your phone number and PIN.");
                return;
            }

            if (!/^\d{10}$/.test(phoneNumber.trim())) {
                setError("Please enter a valid 10-digit phone number.");
                return;
            }

            if (!/^\d{4,8}$/.test(pinNumber)) {
                setError("PIN must contain 4 to 8 digits.");
                return;
            }
        }

        try {
            setLoading(true);

            let response;

            // EMAIL AND PASSWORD LOGIN
            if (loginType === "password") {
                response = await authService.loginWithPassword(
                    email.trim(),
                    password
                );
            }

            // PHONE AND PIN LOGIN
            else {
                response = await authService.loginWithPin(
                    phoneNumber.trim(),
                    pinNumber
                );
            }

            console.log("Login response:", response);

            // VALIDATE SERVER RESPONSE
            if (!response?.token || !response?.role) {
                setError("Invalid response from server. Please try again.");
                return;
            }

            const role = response.role.toUpperCase();

            // ONLY ADMIN AND SUBADMIN
            if (!["ADMIN", "SUBADMIN"].includes(role)) {
                setError("You are not authorized to access this panel.");
                return;
            }

            // STORE JWT TOKEN
            localStorage.setItem("token", response.token);

            // STORE USER DETAILS
            const userData = {
                role: role,
                email: loginType === "password" ? email.trim() : null,
                phoneNumber: loginType === "pin" ? phoneNumber.trim() : null,
            };

            localStorage.setItem("user", JSON.stringify(userData));

            // NAVIGATE TO ADMIN DASHBOARD
            navigate("/admin/dashboard", {
                replace: true,
            });

        } catch (err) {
            console.error("Login error:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Invalid login credentials. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    // CHANGE LOGIN METHOD
    const changeLoginType = (type) => {
        setLoginType(type);
        setError("");
        setShowSecret(false);
    };

    return (
        <main className={styles.page}>

            <div className={`${styles.bgCircle} ${styles.circleOne}`} />
            <div className={`${styles.bgCircle} ${styles.circleTwo}`} />

            <section className={styles.wrapper}>

                {/* BRAND SECTION */}
                <div className={styles.brandSection}>

                    <div className={styles.brandLogo}>
                        <div className={styles.logoIcon}>
                            <Coffee size={30} />
                        </div>

                        <div>
                            <h1>CHAI CHEW</h1>
                            <span>BREWED WITH LOVE</span>
                        </div>
                    </div>

                    <div className={styles.brandMessage}>

                        <span className={styles.eyebrow}>
                            <Leaf size={15} />
                            YOUR TEA SHOP. YOUR CONTROL.
                        </span>

                        <h2>
                            Every great day
                            <br />
                            starts with a
                            <span> perfect chai.</span>
                        </h2>

                        <p>
                            Manage your tea shop effortlessly.
                            Everything you need, all in one place.
                        </p>

                    </div>

                    {/* ANIMATED TEA CUP */}
                    <div className={styles.cupScene}>

                        <div className={`${styles.steam} ${styles.steamOne}`} />
                        <div className={`${styles.steam} ${styles.steamTwo}`} />
                        <div className={`${styles.steam} ${styles.steamThree}`} />

                        <div className={styles.cup}>
                            <div className={styles.tea} />
                            <div className={styles.cupHandle} />
                            <div className={styles.cupBase} />
                        </div>

                        <div className={styles.cupShadow} />

                    </div>

                    <div className={styles.brandBottom}>
                        <div />
                        <span>FRESHLY BREWED · ALWAYS WELCOME</span>
                    </div>

                </div>

                {/* LOGIN SECTION */}
                <div className={styles.formSection}>

                    {/* MOBILE BRAND */}
                    <div className={styles.mobileBrand}>

                        <div className={styles.mobileLogo}>
                            <Coffee size={25} />
                        </div>

                        <div>
                            <h1>CHAI CHEW</h1>
                            <span>BREWED WITH LOVE</span>
                        </div>

                    </div>

                    <div className={styles.formWrapper}>

                        {/* FORM HEADING */}
                        <div className={styles.formHeading}>

                            <div className={styles.welcomeTag}>
                                STAFF ACCESS
                            </div>

                            <h2>Welcome back!</h2>

                            <p>
                                Sign in to access your tea shop management.
                            </p>

                        </div>

                        {/* LOGIN METHODS */}
                        <div className={styles.loginTabs}>

                            <button
                                type="button"
                                className={
                                    loginType === "password"
                                        ? styles.activeTab
                                        : ""
                                }
                                onClick={() => changeLoginType("password")}
                            >
                                <Mail size={17} />
                                Email Login
                            </button>

                            <button
                                type="button"
                                className={
                                    loginType === "pin"
                                        ? styles.activeTab
                                        : ""
                                }
                                onClick={() => changeLoginType("pin")}
                            >
                                <Phone size={17} />
                                Phone & PIN
                            </button>

                        </div>

                        {/* LOGIN FORM */}
                        <form
                            className={styles.loginForm}
                            onSubmit={handleLogin}
                        >

                            {loginType === "password" ? (

                                /* EMAIL LOGIN */
                                <>
                                    <div className={styles.inputGroup}>

                                        <label>Email Address</label>

                                        <div className={styles.inputWrapper}>

                                            <Mail size={18} />

                                            <input
                                                type="email"
                                                placeholder="Enter your email"
                                                value={email}
                                                onChange={(e) =>
                                                    setEmail(e.target.value)
                                                }
                                                autoComplete="username"
                                                required
                                            />

                                        </div>

                                    </div>

                                    <div className={styles.inputGroup}>

                                        <label>Password</label>

                                        <div className={styles.inputWrapper}>

                                            <Lock size={18} />

                                            <input
                                                type={
                                                    showSecret
                                                        ? "text"
                                                        : "password"
                                                }
                                                placeholder="Enter your password"
                                                value={password}
                                                onChange={(e) =>
                                                    setPassword(e.target.value)
                                                }
                                                autoComplete="current-password"
                                                required
                                            />

                                            <button
                                                type="button"
                                                className={styles.eyeButton}
                                                onClick={() =>
                                                    setShowSecret(!showSecret)
                                                }
                                            >
                                                {showSecret ? (
                                                    <EyeOff size={18} />
                                                ) : (
                                                    <Eye size={18} />
                                                )}
                                            </button>

                                        </div>

                                    </div>
                                </>

                            ) : (

                                /* PHONE AND PIN LOGIN */
                                <>
                                    <div className={styles.inputGroup}>

                                        <label>Phone Number</label>

                                        <div className={styles.inputWrapper}>

                                            <Phone size={18} />

                                            <input
                                                type="tel"
                                                placeholder="Enter phone number"
                                                value={phoneNumber}
                                                onChange={(e) =>
                                                    setPhoneNumber(
                                                        e.target.value
                                                            .replace(/\D/g, "")
                                                            .slice(0, 10)
                                                    )
                                                }
                                                maxLength={10}
                                                autoComplete="tel"
                                                required
                                            />

                                        </div>

                                    </div>

                                    <div className={styles.inputGroup}>

                                        <label>PIN Number</label>

                                        <div className={styles.inputWrapper}>

                                            <Lock size={18} />

                                            <input
                                                type={
                                                    showSecret
                                                        ? "text"
                                                        : "password"
                                                }
                                                placeholder="Enter your PIN"
                                                value={pinNumber}
                                                onChange={(e) =>
                                                    setPinNumber(
                                                        e.target.value
                                                            .replace(/\D/g, "")
                                                            .slice(0, 8)
                                                    )
                                                }
                                                inputMode="numeric"
                                                maxLength={8}
                                                autoComplete="current-password"
                                                required
                                            />

                                            <button
                                                type="button"
                                                className={styles.eyeButton}
                                                onClick={() =>
                                                    setShowSecret(!showSecret)
                                                }
                                            >
                                                {showSecret ? (
                                                    <EyeOff size={18} />
                                                ) : (
                                                    <Eye size={18} />
                                                )}
                                            </button>

                                        </div>

                                    </div>
                                </>

                            )}

                            {/* ERROR MESSAGE */}
                            {error && (
                                <div className={styles.errorMessage}>
                                    {error}
                                </div>
                            )}

                            {/* SUBMIT BUTTON */}
                            <button
                                type="submit"
                                className={styles.submitButton}
                                disabled={loading}
                            >

                                <span>
                                    {loading ? "Signing in..." : "Sign In"}
                                </span>

                                {!loading && <ArrowRight size={19} />}

                            </button>

                        </form>

                        {/* SECURITY NOTE */}
                        <div className={styles.secureNote}>
                            <ShieldCheck size={17} />

                            <span>
                                Secure access for authorized staff only
                            </span>
                        </div>

                    </div>

                    {/* FOOTER */}
                    <div className={styles.formFooter}>

                        <span>
                            © {new Date().getFullYear()} Chai Chew
                        </span>

                        <span>
                            MADE FOR YOUR TEA SHOP
                        </span>

                    </div>

                </div>

            </section>

        </main>
    );
}

export default Login;
