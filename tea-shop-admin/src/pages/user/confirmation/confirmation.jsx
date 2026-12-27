
import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
    CheckCircle2,
    Clock,
    Receipt,
    ShoppingBag,
    ChefHat,
    CreditCard,
    ArrowRight,
    Home,
    RefreshCw,
    Phone,
    User,
    AlertCircle,
} from "lucide-react";

import orderService from "../../../services/admin/orderService";
import styles from "./confirmation.module.css";

const ACTIVE_ORDER_KEY = "chaiChewActiveOrder";

const FINAL_STATUSES = [
    "COMPLETED",
    "DELIVERED",
    "CANCELLED",
    "CANCELED",
    "REJECTED",
];

const formatCurrency = (value) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(Number(value || 0));
};

const formatDate = (value) => {
    if (!value) return "Just now";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Just now";

    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const getStatusClass = (status) => {
    switch (String(status || "").toUpperCase()) {
        case "COMPLETED":
        case "DELIVERED":
        case "READY":
            return styles.statusSuccess;

        case "PREPARING":
        case "ACCEPTED":
            return styles.statusProgress;

        case "CANCELLED":
        case "CANCELED":
        case "REJECTED":
            return styles.statusDanger;

        default:
            return styles.statusPending;
    }
};

const getStatusMessage = (status) => {
    switch (String(status || "").toUpperCase()) {
        case "ACCEPTED":
            return "Your order has been accepted by our team.";

        case "PREPARING":
            return "Our team is preparing your delicious order.";

        case "READY":
            return "Your order is ready! Please collect it.";

        case "COMPLETED":
        case "DELIVERED":
            return "Your order has been completed. Enjoy!";

        case "CANCELLED":
        case "CANCELED":
            return "Unfortunately, this order has been cancelled.";

        case "REJECTED":
            return "Unfortunately, your order was rejected.";

        default:
            return "Your order has been received. Waiting for confirmation.";
    }
};

const OrderConfirmation = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const [order, setOrder] = useState(
        location.state?.order || null
    );

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // =========================================
    // READ SAVED GUEST ORDER
    // =========================================

    const getSavedGuestOrder = () => {
        try {
            return JSON.parse(
                localStorage.getItem(ACTIVE_ORDER_KEY) || "null"
            );
        } catch {
            return null;
        }
    };

    const activeOrder = getSavedGuestOrder();

    // =========================================
    // DETECT ORDER TYPE
    // =========================================

    // Explicit checkout navigation state has priority.
    // Otherwise, use the tab-specific guest session.
    const isGuest =
        location.state?.isGuest ??
        Boolean(sessionStorage.getItem("chaiChewGuest"));

    // =========================================
    // ORDER DETAILS
    // =========================================

    const billNumber =
        order?.billNumber ||
        location.state?.order?.billNumber ||
        (isGuest ? activeOrder?.billNumber : null);

    const customerName =
        order?.customerName ||
        location.state?.customerName ||
        (isGuest ? activeOrder?.customerName : null) ||
        localStorage.getItem("customerName") ||
        "Customer";

    const customerPhone =
        order?.phoneNumber ||
        (isGuest ? activeOrder?.phoneNumber : null) ||
        localStorage.getItem("customerPhone");

    // =========================================
    // SAVE UPDATED GUEST ORDER
    // =========================================

    const saveGuestOrder = (latestOrder) => {
        if (!isGuest || !latestOrder?.billNumber) return;

        const existingOrder = getSavedGuestOrder();

        // Do not overwrite another guest order.
        if (
            existingOrder?.billNumber &&
            existingOrder.billNumber !== latestOrder.billNumber
        ) {
            return;
        }

        const status = String(
            latestOrder.orderStatus || "PENDING"
        ).toUpperCase();

        const isFinalStatus = FINAL_STATUSES.includes(status);

        const previousFinalTimestamp =
            existingOrder?.guestFinalStatusAt || null;

        const finalTimestamp =
            isFinalStatus
                ? (
                    previousFinalTimestamp ||
                    latestOrder.completedAt ||
                    latestOrder.deliveredAt ||
                    latestOrder.cancelledAt ||
                    latestOrder.rejectedAt ||
                    new Date().toISOString()
                )
                : null;

        const updatedGuestOrder = {
            ...existingOrder,
            ...latestOrder,
            isGuest: true,
            billNumber: latestOrder.billNumber,
            customerName:
                latestOrder.customerName ||
                existingOrder?.customerName ||
                customerName,
            phoneNumber:
                latestOrder.phoneNumber ||
                existingOrder?.phoneNumber ||
                customerPhone,
            createdAt:
                latestOrder.createdAt ||
                existingOrder?.createdAt ||
                new Date().toISOString(),
            guestFinalStatusAt: finalTimestamp,
            savedAt: existingOrder?.savedAt || Date.now(),
        };

        localStorage.setItem(
            ACTIVE_ORDER_KEY,
            JSON.stringify(updatedGuestOrder)
        );
    };

    // =========================================
    // FETCH LATEST ORDER
    // =========================================

    const fetchOrder = useCallback(async () => {
        if (!billNumber) {
            setError("Order details could not be found.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = isGuest
                ? await orderService.getGuestOrderByBillNumber(billNumber)
                : await orderService.getCustomerOrderByBillNumber(billNumber);

            const latestOrder = response?.data ?? response;

            if (!latestOrder) {
                throw new Error("Order details were not returned.");
            }

            setOrder(latestOrder);

            // Only guest orders are stored locally.
            if (isGuest) {
                saveGuestOrder(latestOrder);
            }

        } catch (err) {
            console.error(
                "Order confirmation fetch failed:",
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                err?.message ||
                "Unable to refresh your order details."
            );

        } finally {
            setLoading(false);
        }
    }, [billNumber, isGuest]);

    // =========================================
    // INITIAL LOAD AND LIVE STATUS UPDATES
    // =========================================

    useEffect(() => {
        if (!billNumber) {
            setError("Order reference is missing.");
            return;
        }

        fetchOrder();

        const interval = setInterval(() => {
            fetchOrder();
        }, 10000);

        return () => clearInterval(interval);
    }, [billNumber, fetchOrder]);

    // =========================================
    // ORDER DISPLAY DATA
    // =========================================

    const items = order?.items || [];

    const orderTotal =
        order?.totalSellingAmount ??
        order?.totalAmount ??
        order?.grandTotal ??
        0;

    const orderStatus =
        order?.orderStatus || "PENDING";

    const paymentStatus =
        order?.paymentStatus || "UNPAID";

    const normalizedOrderStatus =
        String(orderStatus).toUpperCase();

    const isCancelled = [
        "CANCELLED",
        "CANCELED",
        "REJECTED",
    ].includes(normalizedOrderStatus);

    const isFinalOrder = FINAL_STATUSES.includes(
        normalizedOrderStatus
    );

    // =========================================
    // NAVIGATION
    // =========================================

    const handleTrackOrder = () => {
        navigate("/customer/orders/current");
    };

    return (
        <div className={styles.page}>

            <div className={styles.container}>

                {/* SUCCESS HEADER */}

                <div className={styles.successSection}>

                    <div className={styles.successIcon}>
                        {isCancelled ? (
                            <AlertCircle size={38} />
                        ) : (
                            <CheckCircle2 size={42} />
                        )}
                    </div>

                    <h1>
                        {isCancelled
                            ? "Order Cancelled"
                            : "Order Placed Successfully!"}
                    </h1>

                    <p>
                        {isCancelled
                            ? "Please contact our team if you need assistance."
                            : "Thank you for ordering with Chai Chew Tea."}
                    </p>

                </div>

                {/* ORDER REFERENCE */}

                <div className={styles.referenceCard}>

                    <div className={styles.referenceIcon}>
                        <Receipt size={23} />
                    </div>

                    <div className={styles.referenceDetails}>
                        <span>YOUR ORDER NUMBER</span>

                        <strong>
                            {billNumber || "Loading..."}
                        </strong>

                        <small>
                            Keep this number for order tracking.
                        </small>
                    </div>

                </div>

                {/* LOADING */}

                {loading && !order && (
                    <div className={styles.loading}>
                        <RefreshCw
                            className={styles.spin}
                            size={22}
                        />
                        <span>Loading your order...</span>
                    </div>
                )}

                {/* ERROR */}

                {error && !order && (
                    <div className={styles.errorBox}>
                        <AlertCircle size={20} />
                        <span>{error}</span>

                        <button onClick={fetchOrder}>
                            Try Again
                        </button>
                    </div>
                )}

                {order && (
                    <>

                        {/* ORDER STATUS */}

                        <section className={styles.card}>

                            <div className={styles.sectionHeading}>
                                <div>
                                    <h2>Order Status</h2>
                                    <p>
                                        Live updates about your order
                                    </p>
                                </div>

                                <button
                                    className={styles.refreshButton}
                                    onClick={fetchOrder}
                                    disabled={loading}
                                    aria-label="Refresh order status"
                                >
                                    <RefreshCw
                                        size={17}
                                        className={
                                            loading ? styles.spin : ""
                                        }
                                    />
                                </button>
                            </div>

                            <div className={styles.statusBox}>

                                <div className={styles.statusIcon}>
                                    <ChefHat size={26} />
                                </div>

                                <div className={styles.statusText}>
                                    <span>Current Status</span>

                                    <strong
                                        className={getStatusClass(orderStatus)}
                                    >
                                        {String(orderStatus).replaceAll("_", " ")}
                                    </strong>

                                    <p>
                                        {getStatusMessage(orderStatus)}
                                    </p>
                                </div>

                            </div>

                            {order?.estimatedPreparationMinutes != null && (
                                <div className={styles.estimate}>
                                    <Clock size={18} />

                                    <span>
                                        Estimated preparation time:
                                        <strong>
                                            {" "}
                                            {order.estimatedPreparationMinutes} minutes
                                        </strong>
                                    </span>
                                </div>
                            )}

                            {order?.estimatedReadyAt && (
                                <div className={styles.estimate}>
                                    <Clock size={18} />

                                    <span>
                                        Estimated ready at:
                                        <strong>
                                            {" "}
                                            {formatDate(order.estimatedReadyAt)}
                                        </strong>
                                    </span>
                                </div>
                            )}

                            {isFinalOrder && (
                                <div className={styles.estimate}>
                                    <CheckCircle2 size={18} />

                                    <span>
                                        This order has reached its final status.
                                    </span>
                                </div>
                            )}

                        </section>

                        {/* CUSTOMER DETAILS */}

                        <section className={styles.card}>

                            <div className={styles.sectionHeading}>
                                <div>
                                    <h2>Customer Details</h2>
                                    <p>
                                        Order contact information
                                    </p>
                                </div>
                            </div>

                            <div className={styles.customerInfo}>

                                <div>
                                    <User size={18} />
                                    <span>{customerName}</span>
                                </div>

                                {customerPhone && (
                                    <div>
                                        <Phone size={18} />
                                        <span>{customerPhone}</span>
                                    </div>
                                )}

                            </div>

                            <div className={styles.orderDate}>
                                Order Date: {formatDate(order?.createdAt)}
                            </div>

                        </section>

                        {/* ORDER ITEMS */}

                        <section className={styles.card}>

                            <div className={styles.sectionHeading}>
                                <div>
                                    <h2>Your Order</h2>
                                    <p>
                                        {items.length} different item(s)
                                    </p>
                                </div>

                                <ShoppingBag size={21} />
                            </div>

                            {items.length > 0 ? (
                                <div className={styles.itemList}>

                                    {items.map((item, index) => {

                                        const quantity =
                                            Number(item.quantity || 0);

                                        const price =
                                            Number(item.sellingPrice || 0);

                                        const lineTotal =
                                            item.lineSellingTotal ??
                                            item.totalSellingAmount ??
                                            price * quantity;

                                        return (
                                            <div
                                                className={styles.item}
                                                key={
                                                    item.id ||
                                                    item.productId ||
                                                    index
                                                }
                                            >

                                                <div className={styles.itemInfo}>
                                                    <strong>
                                                        {item.productName ||
                                                            item.name ||
                                                            "Menu Item"}
                                                    </strong>

                                                    <span>
                                                        {formatCurrency(price)} × {quantity}
                                                    </span>
                                                </div>

                                                <strong className={styles.itemPrice}>
                                                    {formatCurrency(lineTotal)}
                                                </strong>

                                            </div>
                                        );
                                    })}

                                </div>
                            ) : (
                                <p className={styles.emptyItems}>
                                    Item details are not available.
                                </p>
                            )}

                            <div className={styles.totalRow}>
                                <span>Total Amount</span>
                                <strong>
                                    {formatCurrency(orderTotal)}
                                </strong>
                            </div>

                        </section>

                        {/* PAYMENT DETAILS */}

                        <section className={styles.card}>

                            <div className={styles.sectionHeading}>
                                <div>
                                    <h2>Payment Details</h2>
                                    <p>Payment information</p>
                                </div>

                                <CreditCard size={21} />
                            </div>

                            <div className={styles.paymentRow}>
                                <span>Payment Status</span>

                                <strong
                                    className={getStatusClass(paymentStatus)}
                                >
                                    {String(paymentStatus).replaceAll("_", " ")}
                                </strong>
                            </div>

                            <div className={styles.paymentNote}>
                                {String(paymentStatus).toUpperCase() === "PAID"
                                    ? "Your payment has been received."
                                    : "Please follow the payment instructions at the counter."}
                            </div>

                        </section>

                    </>
                )}

                {/* ACTION BUTTONS */}

                <div className={styles.actions}>

                    <button
                        className={styles.trackButton}
                        onClick={handleTrackOrder}
                        disabled={!billNumber}
                    >
                        Track Your Order
                        <ArrowRight size={19} />
                    </button>

                    <button
                        className={styles.homeButton}
                        onClick={() => navigate("/customer/menu")}
                    >
                        <Home size={18} />
                        Back to Menu
                    </button>

                </div>

                <p className={styles.footer}>
                    Thank you for choosing Chai Chew Tea ❤️
                </p>

            </div>

        </div>
    );
};

export default OrderConfirmation;
