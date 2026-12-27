
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    ArrowLeft,
    ShoppingBag,
    Plus,
    Minus,
    Trash2,
    Coffee,
    UserRound,
    Phone,
    ClipboardCheck,
    LoaderCircle,
} from "lucide-react";

import orderService from "../../../services/admin/orderService";
import styles from "./cart.module.css";

// =========================================
// STORAGE CONFIGURATION
// =========================================

const CART_KEY = "chaiChewCart";
const ACTIVE_ORDER_KEY = "chaiChewActiveOrder";
const GUEST_ORDERS_KEY = "chaiChewGuestOrders";

const Cart = () => {
    const navigate = useNavigate();

    const [cartItems, setCartItems] = useState([]);
    const [customerName, setCustomerName] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [isPlacingOrder, setIsPlacingOrder] = useState(false);
    const [formError, setFormError] = useState("");

    // =========================================
    // LOAD CART AND CUSTOMER DETAILS
    // =========================================

    useEffect(() => {
        const loadCart = () => {
            try {
                const savedCart = JSON.parse(
                    localStorage.getItem(CART_KEY) || "[]"
                );

                setCartItems(
                    Array.isArray(savedCart) ? savedCart : []
                );
            } catch {
                setCartItems([]);
            }
        };

        setCustomerName(
            localStorage.getItem("customerName") || ""
        );

        setPhoneNumber(
            localStorage.getItem("customerPhone") || ""
        );

        loadCart();

        window.addEventListener("chaiChewCartUpdated", loadCart);
        window.addEventListener("storage", loadCart);

        return () => {
            window.removeEventListener(
                "chaiChewCartUpdated",
                loadCart
            );

            window.removeEventListener("storage", loadCart);
        };
    }, []);

    // =========================================
    // SAVE CART
    // =========================================

    const saveCart = (updatedCart) => {
        setCartItems(updatedCart);

        localStorage.setItem(
            CART_KEY,
            JSON.stringify(updatedCart)
        );

        window.dispatchEvent(
            new Event("chaiChewCartUpdated")
        );
    };

    // =========================================
    // QUANTITY CONTROLS
    // =========================================

    const increaseQuantity = (productId) => {
        if (isPlacingOrder) return;

        saveCart(
            cartItems.map((item) =>
                item.productId === productId
                    ? {
                        ...item,
                        quantity: Number(item.quantity || 0) + 1,
                    }
                    : item
            )
        );
    };

    const decreaseQuantity = (productId) => {
        if (isPlacingOrder) return;

        saveCart(
            cartItems
                .map((item) =>
                    item.productId === productId
                        ? {
                            ...item,
                            quantity: Number(item.quantity || 0) - 1,
                        }
                        : item
                )
                .filter((item) => Number(item.quantity) > 0)
        );
    };

    const removeItem = (productId) => {
        if (isPlacingOrder) return;

        saveCart(
            cartItems.filter(
                (item) => item.productId !== productId
            )
        );
    };

    const clearCart = () => {
        if (isPlacingOrder) return;
        saveCart([]);
    };

    // =========================================
    // CART TOTALS
    // =========================================

    const cartCount = useMemo(
        () =>
            cartItems.reduce(
                (total, item) =>
                    total + Number(item.quantity || 0),
                0
            ),
        [cartItems]
    );

    const subtotal = useMemo(
        () =>
            cartItems.reduce(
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

    // =========================================
    // CUSTOMER VALIDATION
    // =========================================

    const validateCustomerDetails = () => {
        if (!customerName.trim()) {
            setFormError("Please enter your name.");
            return false;
        }

        if (customerName.trim().length < 2) {
            setFormError(
                "Name must contain at least 2 characters."
            );
            return false;
        }

        if (!/^[6-9]\d{9}$/.test(phoneNumber)) {
            setFormError(
                "Please enter a valid 10-digit Indian mobile number."
            );
            return false;
        }

        return true;
    };

    // =========================================
    // SAVE MULTIPLE GUEST ORDERS
    // =========================================

    const saveGuestOrder = (createdOrder) => {
        const newGuestOrder = {
            ...createdOrder,
            id: createdOrder.id ?? null,
            billNumber: createdOrder.billNumber,
            isGuest: true,
            customerName: customerName.trim(),
            phoneNumber: phoneNumber.trim(),
            createdAt:
                createdOrder.createdAt ||
                new Date().toISOString(),
            savedAt: Date.now(),
        };

        let existingOrders = [];

        // Read existing guest orders.
        try {
            const savedOrders = JSON.parse(
                localStorage.getItem(GUEST_ORDERS_KEY) || "[]"
            );

            existingOrders = Array.isArray(savedOrders)
                ? savedOrders
                : savedOrders
                    ? [savedOrders]
                    : [];
        } catch (error) {
            console.error(
                "Unable to read guest order history:",
                error
            );

            existingOrders = [];
        }

        // Migrate the previous single-order storage.
        try {
            const oldOrder = JSON.parse(
                localStorage.getItem(ACTIVE_ORDER_KEY) || "null"
            );

            if (
                oldOrder?.billNumber &&
                !existingOrders.some(
                    (order) =>
                        order.billNumber === oldOrder.billNumber
                )
            ) {
                existingOrders.push(oldOrder);
            }
        } catch (error) {
            console.error(
                "Unable to migrate previous guest order:",
                error
            );
        }

        // Avoid duplicate bill numbers.
        existingOrders = existingOrders.filter(
            (order) =>
                order?.billNumber !== newGuestOrder.billNumber
        );

        // Save newest order first.
        const updatedGuestOrders = [
            newGuestOrder,
            ...existingOrders,
        ];

        localStorage.setItem(
            GUEST_ORDERS_KEY,
            JSON.stringify(updatedGuestOrders)
        );

        // Keep compatibility with the confirmation page.
        localStorage.setItem(
            ACTIVE_ORDER_KEY,
            JSON.stringify(newGuestOrder)
        );

        return newGuestOrder;
    };

    // =========================================
    // PLACE ORDER
    // =========================================

    const handlePlaceOrder = async () => {
        if (isPlacingOrder) return;

        setFormError("");

        if (cartItems.length === 0) {
            setFormError("Your cart is empty.");
            return;
        }

        if (!validateCustomerDetails()) {
            return;
        }

        // =====================================
        // DETECT GUEST OR LOGGED-IN CUSTOMER
        // =====================================

        const guestSession = sessionStorage.getItem(
            "chaiChewGuest"
        );

        const customerToken = localStorage.getItem(
            "customerToken"
        );

        // Guest marker is tab-specific.
        // It takes priority over the shared login token.
        const isGuest = Boolean(guestSession);

        if (!isGuest && !customerToken) {
            setFormError(
                "Your session has expired. Please log in again."
            );

            return;
        }

        // =====================================
        // BUILD ORDER REQUEST
        // =====================================

        const orderRequest = {
            customerName: customerName.trim(),
            phoneNumber: phoneNumber.trim(),
            items: cartItems.map((item) => ({
                productId: Number(item.productId),
                quantity: Number(item.quantity),
            })),
        };

        setIsPlacingOrder(true);

        try {
            // =====================================
            // CALL CORRECT BACKEND ENDPOINT
            // =====================================

            const response = isGuest
                ? await orderService.createGuestOrder(orderRequest)
                : await orderService.createCustomerOrder(orderRequest);

            const createdOrder = response?.data ?? response;

            console.log(
                "Created order response:",
                createdOrder
            );

            // =====================================
            // VALIDATE RESPONSE
            // =====================================

            if (
                !createdOrder ||
                !createdOrder.billNumber
            ) {
                console.error(
                    "Invalid order response:",
                    response
                );

                throw new Error(
                    "Order may have been created, but the bill number was not returned. Please check your order before trying again."
                );
            }

            // =====================================
            // SAVE CUSTOMER DETAILS
            // =====================================

            localStorage.setItem(
                "customerName",
                customerName.trim()
            );

            localStorage.setItem(
                "customerPhone",
                phoneNumber.trim()
            );

            // =====================================
            // SAVE GUEST ORDER HISTORY ONLY
            // =====================================

            if (isGuest) {
                saveGuestOrder(createdOrder);
            }

            // Logged-in orders are fetched from the backend.
            // They are never stored in guest order history.

            // =====================================
            // CLEAR CART AFTER SUCCESS
            // =====================================

            localStorage.removeItem(CART_KEY);

            setCartItems([]);

            window.dispatchEvent(
                new Event("chaiChewCartUpdated")
            );

            // =====================================
            // NAVIGATE TO CONFIRMATION
            // =====================================

            navigate("/customer/order-confirmation", {
                replace: true,
                state: {
                    order: createdOrder,
                    isGuest,
                    customerName: customerName.trim(),
                },
            });

        } catch (error) {
            console.error(
                "Order placement failed:",
                error
            );

            const message =
                error?.response?.data?.message ||
                error?.response?.data?.error ||
                error?.message ||
                "Unable to place your order. Please try again.";

            setFormError(message);

        } finally {
            setIsPlacingOrder(false);
        }
    };

    // =========================================
    // UI
    // =========================================

    return (
        <div className={styles.cartPage}>

            {/* PAGE HEADER */}

            <div className={styles.pageHeader}>

                <button
                    className={styles.backButton}
                    onClick={() => navigate(-1)}
                    aria-label="Go back"
                    disabled={isPlacingOrder}
                >
                    <ArrowLeft size={19} />
                </button>

                <div>
                    <span className={styles.eyebrow}>
                        <Coffee size={13} />
                        CHAI CHEW
                    </span>

                    <h1>Your Cart</h1>

                    <p>
                        Everything you love, in one place.
                    </p>
                </div>

            </div>

            {/* EMPTY CART */}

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

                    {/* CART HEADING */}

                    <div className={styles.cartHeading}>

                        <div>
                            <h2>Order Items</h2>
                            <p>{cartCount} items in your cart</p>
                        </div>

                        <button
                            className={styles.clearButton}
                            onClick={clearCart}
                            disabled={isPlacingOrder}
                        >
                            Clear cart
                        </button>

                    </div>

                    <div className={styles.cartContent}>

                        {/* CART ITEMS */}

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
                                                    disabled={isPlacingOrder}
                                                    aria-label="Decrease quantity"
                                                >
                                                    <Minus size={14} />
                                                </button>

                                                <span>{item.quantity}</span>

                                                <button
                                                    onClick={() =>
                                                        increaseQuantity(item.productId)
                                                    }
                                                    disabled={isPlacingOrder}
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
                                                disabled={isPlacingOrder}
                                            >
                                                <Trash2 size={15} />
                                                Remove
                                            </button>

                                        </div>

                                    </div>

                                    {/* DESKTOP ITEM ACTIONS */}

                                    <div className={styles.itemActions}>

                                        <div className={styles.quantityControl}>

                                            <button
                                                onClick={() =>
                                                    decreaseQuantity(item.productId)
                                                }
                                                disabled={isPlacingOrder}
                                                aria-label="Decrease quantity"
                                            >
                                                <Minus size={14} />
                                            </button>

                                            <span>{item.quantity}</span>

                                            <button
                                                onClick={() =>
                                                    increaseQuantity(item.productId)
                                                }
                                                disabled={isPlacingOrder}
                                                aria-label="Increase quantity"
                                            >
                                                <Plus size={14} />
                                            </button>

                                        </div>

                                        <strong>
                                            {formatPrice(
                                                Number(item.sellingPrice || 0) *
                                                Number(item.quantity || 0)
                                            )}
                                        </strong>

                                        <button
                                            className={styles.desktopRemove}
                                            onClick={() =>
                                                removeItem(item.productId)
                                            }
                                            disabled={isPlacingOrder}
                                            aria-label="Remove item"
                                        >
                                            <Trash2 size={16} />
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                        {/* ORDER SUMMARY */}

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

                            {/* CUSTOMER DETAILS */}

                            <div className={styles.customerDetails}>

                                <h3>
                                    <UserRound size={17} />
                                    Your Details
                                </h3>

                                <p className={styles.requiredNote}>
                                    Name and mobile number are required.
                                </p>

                                <label htmlFor="customerName">
                                    Customer Name <span>*</span>
                                </label>

                                <div className={styles.inputWrapper}>

                                    <UserRound size={17} />

                                    <input
                                        id="customerName"
                                        type="text"
                                        placeholder="Enter your name"
                                        value={customerName}
                                        onChange={(event) => {
                                            setCustomerName(event.target.value);
                                            setFormError("");
                                        }}
                                        maxLength={80}
                                        required
                                        disabled={isPlacingOrder}
                                    />

                                </div>

                                <label htmlFor="customerPhone">
                                    Mobile Number <span>*</span>
                                </label>

                                <div className={styles.inputWrapper}>

                                    <Phone size={17} />

                                    <input
                                        id="customerPhone"
                                        type="tel"
                                        placeholder="10-digit mobile number"
                                        value={phoneNumber}
                                        onChange={(event) => {
                                            setPhoneNumber(
                                                event.target.value
                                                    .replace(/\D/g, "")
                                                    .slice(0, 10)
                                            );

                                            setFormError("");
                                        }}
                                        maxLength={10}
                                        inputMode="numeric"
                                        required
                                        disabled={isPlacingOrder}
                                    />

                                </div>

                            </div>

                            {/* ERROR MESSAGE */}

                            {formError && (

                                <div className={styles.formError}>
                                    {formError}
                                </div>

                            )}

                            <p className={styles.summaryNote}>
                                Please check your items and details
                                before placing your order.
                            </p>

                            {/* PLACE ORDER */}

                            <button
                                className={styles.checkoutButton}
                                onClick={handlePlaceOrder}
                                disabled={
                                    cartItems.length === 0 ||
                                    isPlacingOrder
                                }
                            >

                                {isPlacingOrder ? (

                                    <>
                                        <LoaderCircle
                                            size={18}
                                            className={styles.spin}
                                        />

                                        Placing Order...
                                    </>

                                ) : (

                                    <>
                                        <ClipboardCheck size={18} />
                                        Place Order
                                    </>

                                )}

                            </button>

                            <button
                                className={styles.continueButton}
                                onClick={() => navigate("/customer/menu")}
                                disabled={isPlacingOrder}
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
