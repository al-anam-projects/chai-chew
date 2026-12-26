
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    ShoppingBag,
    Plus,
    Minus,
    Trash2,
    ShoppingCart,
    Coffee,
    UserRound,
    Phone,
    ClipboardCheck,
} from "lucide-react";

import styles from "./cart.module.css";

const CART_KEY = "chaiChewCart";

const Cart = () => {
    const navigate = useNavigate();

    const [cartItems, setCartItems] = useState([]);
    const [isGuest, setIsGuest] = useState(false);
    const [customerName, setCustomerName] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");

    useEffect(() => {
        const loadCart = () => {
            try {
                const savedCart = JSON.parse(
                    localStorage.getItem(CART_KEY) || "[]"
                );
                setCartItems(Array.isArray(savedCart) ? savedCart : []);
            } catch {
                setCartItems([]);
            }
        };

        const guestSession = sessionStorage.getItem("chaiChewGuest");
        const customerToken = localStorage.getItem("customerToken");

        const guest = Boolean(guestSession) && !customerToken;

        setIsGuest(guest);

        if (!guest) {
            setCustomerName(
                localStorage.getItem("customerName") || ""
            );
        }

        loadCart();

        window.addEventListener("chaiChewCartUpdated", loadCart);
        window.addEventListener("storage", loadCart);

        return () => {
            window.removeEventListener("chaiChewCartUpdated", loadCart);
            window.removeEventListener("storage", loadCart);
        };
    }, []);

    const saveCart = (updatedCart) => {
        setCartItems(updatedCart);
        localStorage.setItem(CART_KEY, JSON.stringify(updatedCart));
        window.dispatchEvent(new Event("chaiChewCartUpdated"));
    };

    const increaseQuantity = (productId) => {
        saveCart(
            cartItems.map((item) =>
                item.productId === productId
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            )
        );
    };

    const decreaseQuantity = (productId) => {
        saveCart(
            cartItems
                .map((item) =>
                    item.productId === productId
                        ? { ...item, quantity: item.quantity - 1 }
                        : item
                )
                .filter((item) => item.quantity > 0)
        );
    };

    const removeItem = (productId) => {
        saveCart(
            cartItems.filter((item) => item.productId !== productId)
        );
    };

    const clearCart = () => saveCart([]);

    const cartCount = useMemo(
        () => cartItems.reduce(
            (total, item) => total + Number(item.quantity || 0),
            0
        ),
        [cartItems]
    );

    const subtotal = useMemo(
        () => cartItems.reduce(
            (total, item) =>
                total +
                Number(item.sellingPrice || 0) *
                Number(item.quantity || 0),
            0
        ),
        [cartItems]
    );

    const formatPrice = (price) =>
        `₹${Number(price || 0).toFixed(2)}`;

    const handlePlaceOrder = () => {
        if (cartItems.length === 0) return;

        if (isGuest) {
            if (!customerName.trim()) {
                alert("Please enter your name.");
                return;
            }

            if (!/^\d{10}$/.test(phoneNumber)) {
                alert("Please enter a valid 10-digit phone number.");
                return;
            }
        }

        // Next: Connect this data to the backend order creation API.
        const orderDetails = {
            customerName: customerName.trim(),
            phoneNumber: phoneNumber.trim(),
            items: cartItems.map((item) => ({
                productId: item.productId,
                quantity: item.quantity,
            })),
            totalAmount: subtotal,
        };

        console.log("Order details ready:", orderDetails);

        alert(
            "Customer details are ready. Connect the order API to place your order."
        );
    };

    return (
        <div className={styles.cartPage}>
            <div className={styles.pageHeader}>
                <button
                    className={styles.backButton}
                    onClick={() => navigate(-1)}
                    aria-label="Go back"
                >
                    <ArrowLeft size={19} />
                </button>

                <div>
                    <span className={styles.eyebrow}>
                        <Coffee size={13} /> CHAI CHEW
                    </span>
                    <h1>Your Cart</h1>
                    <p>Everything you love, in one place.</p>
                </div>
            </div>

            {cartItems.length === 0 ? (
                <div className={styles.emptyCart}>
                    <div className={styles.emptyIcon}>
                        <ShoppingBag size={34} />
                    </div>

                    <h2>Your cart is empty</h2>
                    <p>
                        Looks like you haven't added anything delicious yet.
                    </p>

                    <button
                        className={styles.browseButton}
                        onClick={() => navigate("/customer/menu")}
                    >
                        <Coffee size={17} />
                        Explore Menu
                    </button>
                </div>
            ) : (
                <>
                    <div className={styles.cartHeading}>
                        <div>
                            <h2>Order Items</h2>
                            <p>{cartCount} items in your cart</p>
                        </div>

                        <button
                            className={styles.clearButton}
                            onClick={clearCart}
                        >
                            Clear cart
                        </button>
                    </div>

                    <div className={styles.cartContent}>
                        <div className={styles.itemsList}>
                            {cartItems.map((item) => (
                                <div
                                    className={styles.cartItem}
                                    key={item.productId}
                                >
                                    <div className={styles.itemImage}>
                                        {item.mainImageUrl ? (
                                            <img
                                                src={item.mainImageUrl}
                                                alt={item.productName}
                                            />
                                        ) : (
                                            <Coffee size={27} />
                                        )}
                                    </div>

                                    <div className={styles.itemDetails}>
                                        <h3>{item.productName}</h3>

                                        <span className={styles.itemPrice}>
                                            {formatPrice(item.sellingPrice)}
                                        </span>

                                        <div className={styles.mobileControls}>
                                            <div className={styles.quantityControl}>
                                                <button
                                                    onClick={() =>
                                                        decreaseQuantity(item.productId)
                                                    }
                                                    aria-label="Decrease quantity"
                                                >
                                                    <Minus size={14} />
                                                </button>
                                                <span>{item.quantity}</span>
                                                <button
                                                    onClick={() =>
                                                        increaseQuantity(item.productId)
                                                    }
                                                    aria-label="Increase quantity"
                                                >
                                                    <Plus size={14} />
                                                </button>
                                            </div>

                                            <button
                                                className={styles.removeButton}
                                                onClick={() =>
                                                    removeItem(item.productId)
                                                }
                                            >
                                                <Trash2 size={15} />
                                                Remove
                                            </button>
                                        </div>
                                    </div>

                                    <div className={styles.itemActions}>
                                        <div className={styles.quantityControl}>
                                            <button
                                                onClick={() =>
                                                    decreaseQuantity(item.productId)
                                                }
                                                aria-label="Decrease quantity"
                                            >
                                                <Minus size={14} />
                                            </button>
                                            <span>{item.quantity}</span>
                                            <button
                                                onClick={() =>
                                                    increaseQuantity(item.productId)
                                                }
                                                aria-label="Increase quantity"
                                            >
                                                <Plus size={14} />
                                            </button>
                                        </div>

                                        <strong>
                                            {formatPrice(
                                                Number(item.sellingPrice || 0) *
                                                item.quantity
                                            )}
                                        </strong>

                                        <button
                                            className={styles.desktopRemove}
                                            onClick={() =>
                                                removeItem(item.productId)
                                            }
                                            aria-label="Remove item"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <aside className={styles.summaryCard}>
                            <h2>Order Summary</h2>

                            <div className={styles.summaryRow}>
                                <span>Items ({cartCount})</span>
                                <strong>{formatPrice(subtotal)}</strong>
                            </div>

                            <div className={styles.summaryRow}>
                                <span>Order Type</span>
                                <strong>At shop</strong>
                            </div>

                            <div className={styles.summaryDivider} />

                            <div className={styles.totalRow}>
                                <span>Total Amount</span>
                                <strong>{formatPrice(subtotal)}</strong>
                            </div>

                            {isGuest && (
                                <div className={styles.customerDetails}>
                                    <h3>
                                        <UserRound size={17} />
                                        Your Details
                                    </h3>

                                    <label>Customer Name</label>
                                    <div className={styles.inputWrapper}>
                                        <UserRound size={17} />
                                        <input
                                            type="text"
                                            placeholder="Enter your name"
                                            value={customerName}
                                            onChange={(e) =>
                                                setCustomerName(e.target.value)
                                            }
                                            maxLength={80}
                                        />
                                    </div>

                                    <label>Mobile Number</label>
                                    <div className={styles.inputWrapper}>
                                        <Phone size={17} />
                                        <input
                                            type="tel"
                                            placeholder="10-digit mobile number"
                                            value={phoneNumber}
                                            onChange={(e) =>
                                                setPhoneNumber(
                                                    e.target.value
                                                        .replace(/\D/g, "")
                                                        .slice(0, 10)
                                                )
                                            }
                                            maxLength={10}
                                        />
                                    </div>
                                </div>
                            )}

                            {!isGuest && (
                                <div className={styles.loggedInInfo}>
                                    <UserRound size={17} />
                                    <span>
                                        Ordering as <strong>{customerName || "Customer"}</strong>
                                    </span>
                                </div>
                            )}

                            <p className={styles.summaryNote}>
                                Please check your items before placing your order.
                            </p>

                            <button
                                className={styles.checkoutButton}
                                onClick={handlePlaceOrder}
                                disabled={cartItems.length === 0}
                            >
                                <ClipboardCheck size={18} />
                                Place Order
                            </button>

                            <button
                                className={styles.continueButton}
                                onClick={() => navigate("/customer/menu")}
                            >
                                Continue Shopping
                            </button>
                        </aside>
                    </div>
                </>
            )}
        </div>
    );
};

export default Cart;
