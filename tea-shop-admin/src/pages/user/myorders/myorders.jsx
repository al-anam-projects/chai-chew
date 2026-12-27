
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { useNavigate } from "react-router-dom";

import {
    ArrowLeft,
    RefreshCw,
    X,
    Package,
    CalendarDays,
    Receipt,
    CreditCard,
    LoaderCircle,
    AlertCircle,
    Coffee,
    ChevronRight,
    Search,
    FilterX,
    Clock,
    ShoppingCart,
    RotateCcw,
    CheckCircle2,
} from "lucide-react";

import orderService from "../../../services/admin/orderService";
import styles from "./myorders.module.css";

// ======================================
// STORAGE CONFIGURATION
// ======================================

const ACTIVE_ORDER_KEY = "chaiChewActiveOrder";
const GUEST_ORDERS_KEY = "chaiChewGuestOrders";
const CART_KEY = "chaiChewCart";

const GUEST_ORDER_RETENTION = 24 * 60 * 60 * 1000;
const MAX_DISPLAY_ORDERS = 10;

// ======================================
// RESPONSE HELPERS
// ======================================

const getResponseData = (response) =>
    response?.data ?? response;

const getOrderArray = (response) => {
    const data = getResponseData(response);

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.content)) return data.content;
    if (Array.isArray(data?.orders)) return data.orders;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.items)) return data.items;

    return data ? [data] : [];
};

// ======================================
// ORDER HELPERS
// ======================================

const getBillNumber = (order) =>
    order?.billNumber ||
    order?.orderNumber ||
    order?.invoiceNumber ||
    "Order";

const getOrderKey = (order) => {
    const billNumber = getBillNumber(order);

    if (billNumber !== "Order") {
        return String(billNumber);
    }

    return String(order?.id || order?.orderId || "");
};

const getOrderTotal = (order) =>
    order?.totalSellingAmount ??
    order?.totalAmount ??
    order?.grandTotal ??
    order?.total ??
    0;

const getOrderDate = (order) =>
    order?.createdAt ||
    order?.orderDate ||
    order?.createdDate ||
    order?.date ||
    null;

const getOrderStatus = (order) =>
    String(
        order?.orderStatus ||
        order?.status ||
        "PENDING"
    ).toUpperCase();

const getPaymentStatus = (order) =>
    String(
        order?.paymentStatus ||
        order?.payment?.paymentStatus ||
        "PENDING"
    ).toUpperCase();

const getItems = (order) =>
    order?.items ||
    order?.orderItems ||
    order?.products ||
    [];

const FINAL_ORDER_STATUSES = [
    "COMPLETED",
    "DELIVERED",
    "CANCELLED",
    "CANCELED",
    "REJECTED",
];

const isActiveOrder = (order) =>
    !FINAL_ORDER_STATUSES.includes(getOrderStatus(order));

const isFinalOrder = (order) =>
    FINAL_ORDER_STATUSES.includes(getOrderStatus(order));

// ======================================
// DATE HELPERS
// ======================================

const getValidTimestamp = (value) => {
    if (!value) return null;

    const timestamp = new Date(value).getTime();

    return Number.isFinite(timestamp) ? timestamp : null;
};

const getGuestFinalStatusTimestamp = (order) => {
    const status = getOrderStatus(order);

    if (!FINAL_ORDER_STATUSES.includes(status)) {
        return null;
    }

    const statusTimestampFields = {
        COMPLETED: ["completedAt"],
        DELIVERED: ["deliveredAt"],
        CANCELLED: ["cancelledAt"],
        CANCELED: ["cancelledAt"],
        REJECTED: ["rejectedAt"],
    };

    const fields = statusTimestampFields[status] || [];

    for (const field of fields) {
        const timestamp = getValidTimestamp(order?.[field]);

        if (timestamp) return timestamp;
    }

    return (
        getValidTimestamp(order?.updatedAt) ||
        Date.now()
    );
};

const isGuestOrderExpired = (order, currentTime = Date.now()) => {
    const finalStatusAt = Number(order?.guestFinalStatusAt);

    if (!finalStatusAt || !Number.isFinite(finalStatusAt)) {
        return false;
    }

    return currentTime - finalStatusAt >= GUEST_ORDER_RETENTION;
};

const getRemainingGuestTime = (order, currentTime) => {
    const finalStatusAt = Number(order?.guestFinalStatusAt);

    if (!finalStatusAt) return null;

    const remaining =
        finalStatusAt + GUEST_ORDER_RETENTION - currentTime;

    return Math.max(0, remaining);
};

const formatRemainingTime = (milliseconds) => {
    if (milliseconds === null || milliseconds === undefined) {
        return "";
    }

    const totalSeconds = Math.floor(milliseconds / 1000);

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

// ======================================
// GUEST STORAGE HELPERS
// ======================================

const readGuestOrders = () => {
    let storedOrders = [];

    try {
        const savedText = localStorage.getItem(GUEST_ORDERS_KEY);

        if (savedText) {
            const parsed = JSON.parse(savedText);

            if (Array.isArray(parsed)) {
                storedOrders = parsed;
            } else if (parsed && typeof parsed === "object") {
                storedOrders = [parsed];
            }
        }
    } catch (error) {
        console.error("Unable to read guest orders:", error);
    }

    try {
        const activeText = localStorage.getItem(ACTIVE_ORDER_KEY);

        if (activeText) {
            const activeOrder = JSON.parse(activeText);

            if (activeOrder?.billNumber) {
                storedOrders.push(activeOrder);
            }
        }
    } catch (error) {
        console.error("Unable to read previous guest order:", error);
    }

    const uniqueOrders = new Map();

    storedOrders.forEach((order) => {
        const key = getOrderKey(order);

        if (key) {
            uniqueOrders.set(key, {
                ...(uniqueOrders.get(key) || {}),
                ...order,
                isGuest: true,
            });
        }
    });

    return Array.from(uniqueOrders.values());
};

const saveGuestOrders = (orders) => {
    localStorage.setItem(
        GUEST_ORDERS_KEY,
        JSON.stringify(orders)
    );

    if (orders.length > 0) {
        localStorage.setItem(
            ACTIVE_ORDER_KEY,
            JSON.stringify(orders[0])
        );
    } else {
        localStorage.removeItem(ACTIVE_ORDER_KEY);
    }
};

// ======================================
// CURRENCY AND DATE FORMATTING
// ======================================

const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(Number(amount || 0));

const formatDate = (dateValue) => {
    if (!dateValue) return "Date unavailable";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Date unavailable";
    }

    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

// ======================================
// PRODUCT HELPERS
// ======================================

const getItemName = (item) =>
    item?.productName ||
    item?.name ||
    item?.product?.name ||
    "Product";

const getItemQuantity = (item) =>
    Number(item?.quantity ?? item?.qty ?? 0);

const getItemPrice = (item) =>
    Number(
        item?.sellingPrice ??
        item?.unitPrice ??
        item?.price ??
        item?.product?.sellingPrice ??
        0
    );

const getItemTotal = (item) => {
    const total =
        item?.lineSellingTotal ??
        item?.lineTotal ??
        item?.totalPrice ??
        item?.subtotal;

    return total !== undefined && total !== null
        ? Number(total)
        : getItemQuantity(item) * getItemPrice(item);
};

// ======================================
// REORDER HELPERS
// ======================================

const getProductId = (item) =>
    item?.productId ??
    item?.product?.id ??
    item?.product?.productId ??
    item?.id ??
    null;

const getCartProductName = (item) =>
    item?.productName ||
    item?.name ||
    item?.product?.name ||
    "Product";

const getCartProductImage = (item) =>
    item?.mainImageUrl ||
    item?.imageUrl ||
    item?.product?.mainImageUrl ||
    item?.product?.imageUrl ||
    item?.product?.images?.[0]?.imageUrl ||
    "";

const getCartSellingPrice = (item) =>
    Number(
        item?.sellingPrice ??
        item?.product?.sellingPrice ??
        item?.unitPrice ??
        item?.price ??
        0
    );

// ======================================
// STATUS STYLING
// ======================================

const getStatusClass = (status) => {
    const normalized = String(status || "").toUpperCase();

    if (
        ["COMPLETED", "DELIVERED", "PAID", "SUCCESS"].includes(normalized)
    ) {
        return styles.statusSuccess;
    }

    if (
        ["CANCELLED", "CANCELED", "REJECTED", "FAILED"].includes(normalized)
    ) {
        return styles.statusDanger;
    }

    if (
        ["PREPARING", "ACCEPTED", "READY", "PARTIALLY_PAID"].includes(normalized)
    ) {
        return styles.statusWarning;
    }

    return styles.statusPending;
};

// ======================================
// MAIN COMPONENT
// ======================================

const MyOrders = () => {
    const navigate = useNavigate();

    const [orders, setOrders] = useState([]);
    const [guestOrders, setGuestOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [reorderingKey, setReorderingKey] = useState("");
    const [error, setError] = useState("");

    const [billSearch, setBillSearch] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    const [currentTime, setCurrentTime] = useState(Date.now());

    const loadingRequestRef = useRef(false);
    const mountedRef = useRef(true);

    // ======================================
    // SESSION DETECTION
    // ======================================

    const customerToken = localStorage.getItem("customerToken");
    const guestSession = sessionStorage.getItem("chaiChewGuest");

    const isGuest = Boolean(guestSession);
    const isLoggedIn = Boolean(customerToken) && !isGuest;

    // ======================================
    // LOAD GUEST ORDERS
    // ======================================

    const loadGuestOrders = async () => {
        const savedOrders = readGuestOrders();

        if (savedOrders.length === 0) {
            setGuestOrders([]);
            return;
        }

        const currentTime = Date.now();

        const validSavedOrders = savedOrders.filter(
            (order) => !isGuestOrderExpired(order, currentTime)
        );

        const updatedOrders = await Promise.all(
            validSavedOrders.map(async (savedOrder) => {
                try {
                    const billNumber = getBillNumber(savedOrder);

                    if (billNumber === "Order") {
                        return savedOrder;
                    }

                    const response =
                        await orderService.getGuestOrderByBillNumber(
                            billNumber
                        );

                    const latestOrder = getResponseData(response);

                    if (
                        !latestOrder ||
                        typeof latestOrder !== "object"
                    ) {
                        return savedOrder;
                    }

                    const mergedOrder = {
                        ...savedOrder,
                        ...latestOrder,
                        isGuest: true,
                    };

                    if (isFinalOrder(mergedOrder)) {
                        mergedOrder.guestFinalStatusAt =
                            Number(savedOrder.guestFinalStatusAt) ||
                            getGuestFinalStatusTimestamp(mergedOrder);
                    } else {
                        delete mergedOrder.guestFinalStatusAt;
                    }

                    return mergedOrder;

                } catch (err) {
                    console.error(
                        `Unable to refresh guest order ${getBillNumber(savedOrder)}:`,
                        err
                    );

                    return savedOrder;
                }
            })
        );

        const nonExpiredOrders = updatedOrders.filter(
            (order) => !isGuestOrderExpired(order, Date.now())
        );

        nonExpiredOrders.sort((a, b) => {
            const dateA = getValidTimestamp(getOrderDate(a)) || 0;
            const dateB = getValidTimestamp(getOrderDate(b)) || 0;

            return dateB - dateA;
        });

        saveGuestOrders(nonExpiredOrders);

        setGuestOrders(nonExpiredOrders);
    };

    // ======================================
    // LOAD ORDERS
    // ======================================

    const loadOrders = useCallback(async (showLoader = true) => {
        if (loadingRequestRef.current) return;

        loadingRequestRef.current = true;

        if (showLoader) {
            setLoading(true);
        } else {
            setRefreshing(true);
        }

        setError("");

        try {
            if (isGuest) {
                setOrders([]);
                setSelectedOrder(null);

                await loadGuestOrders();

                return;
            }

            if (!isLoggedIn) {
                setGuestOrders([]);
                setOrders([]);
                setSelectedOrder(null);
                return;
            }

            setGuestOrders([]);

            const [allResponse, currentResponse] =
                await Promise.all([
                    orderService.getCustomerOrders(0, 50),
                    orderService.getCurrentOrders(0, 50),
                ]);

            const allOrders = getOrderArray(allResponse);
            const currentOrders = getOrderArray(currentResponse);

            const combined = [
                ...currentOrders,
                ...allOrders,
            ];

            const uniqueOrders = Array.from(
                new Map(
                    combined.map((order, index) => [
                        getOrderKey(order) ||
                        `order-${index}`,
                        order,
                    ])
                ).values()
            );

            uniqueOrders.sort((a, b) => {
                const dateA = getValidTimestamp(getOrderDate(a)) || 0;
                const dateB = getValidTimestamp(getOrderDate(b)) || 0;

                return dateB - dateA;
            });

            setOrders(uniqueOrders);

        } catch (err) {
            console.error("Failed to load orders:", err);

            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Unable to load your orders. Please try again."
            );

        } finally {
            loadingRequestRef.current = false;

            if (mountedRef.current) {
                setLoading(false);
                setRefreshing(false);
            }
        }
    }, [isGuest, isLoggedIn]);

    // ======================================
    // INITIAL LOAD
    // ======================================

    useEffect(() => {
        mountedRef.current = true;

        loadOrders(true);

        return () => {
            mountedRef.current = false;
        };
    }, [loadOrders]);

    // ======================================
    // AUTOMATIC ORDER REFRESH
    // ======================================

    useEffect(() => {
        const interval = setInterval(() => {
            loadOrders(false);
        }, 10000);

        return () => clearInterval(interval);
    }, [loadOrders]);

    // ======================================
    // LIVE COUNTDOWN CLOCK
    // ======================================

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTime(Date.now());
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    // ======================================
    // AUTOMATIC GUEST ORDER EXPIRY
    // ======================================

    useEffect(() => {
        if (!isGuest || guestOrders.length === 0) return;

        const validOrders = guestOrders.filter(
            (order) => !isGuestOrderExpired(order, currentTime)
        );

        if (validOrders.length !== guestOrders.length) {
            setGuestOrders(validOrders);
            saveGuestOrders(validOrders);

            if (
                selectedOrder &&
                !validOrders.some(
                    (order) =>
                        getOrderKey(order) === getOrderKey(selectedOrder)
                )
            ) {
                setSelectedOrder(null);
            }
        }
    }, [currentTime, guestOrders, isGuest, selectedOrder]);

    // ======================================
    // REORDER PREVIOUS ORDER
    // ======================================

    const handleReorder = async (order) => {
        if (!isLoggedIn || isGuest) {
            return;
        }

        const orderKey = getOrderKey(order);

        if (reorderingKey) return;

        const previousItems = getItems(order);

        if (!previousItems.length) {
            alert("Products are not available in this order.");
            return;
        }

        setReorderingKey(orderKey);

        try {
            let existingCart = [];

            try {
                const savedCart = JSON.parse(
                    localStorage.getItem(CART_KEY) || "[]"
                );

                existingCart = Array.isArray(savedCart)
                    ? savedCart
                    : [];
            } catch {
                existingCart = [];
            }

            const updatedCart = [...existingCart];

            let addedCount = 0;
            let skippedCount = 0;

            for (const item of previousItems) {
                const productId = getProductId(item);
                const quantity = getItemQuantity(item);

                if (
                    !productId ||
                    !Number.isFinite(quantity) ||
                    quantity <= 0
                ) {
                    skippedCount++;
                    continue;
                }

                const existingIndex = updatedCart.findIndex(
                    (cartItem) =>
                        String(cartItem.productId) === String(productId)
                );

                const oldCartItem =
                    existingIndex >= 0
                        ? updatedCart[existingIndex]
                        : null;

                const product = item?.product || {};

                const cartItem = {
                    productId: Number(productId),
                    productName:
                        getItemName(item) !== "Product"
                            ? getItemName(item)
                            : getCartProductName(item),
                    mainImageUrl: getCartProductImage(item),
                    sellingPrice: getCartSellingPrice(item),
                    quantity,
                };

                if (existingIndex >= 0) {
                    updatedCart[existingIndex] = {
                        ...oldCartItem,
                        ...cartItem,
                        quantity:
                            Number(oldCartItem.quantity || 0) + quantity,
                    };
                } else {
                    updatedCart.push(cartItem);
                }

                addedCount++;
            }

            if (addedCount === 0) {
                alert(
                    "No valid products could be added from this order."
                );
                return;
            }

            localStorage.setItem(
                CART_KEY,
                JSON.stringify(updatedCart)
            );

            window.dispatchEvent(
                new Event("chaiChewCartUpdated")
            );

            if (skippedCount > 0) {
                alert(
                    `${addedCount} product(s) added to your cart. ${skippedCount} unavailable or invalid item(s) were skipped. Please review your cart.`
                );
            }

            navigate("/customer/cart", {
                state: {
                    fromReorder: true,
                    originalBillNumber: getBillNumber(order),
                },
            });

        } catch (err) {
            console.error("Reorder failed:", err);

            alert(
                "Unable to reorder these items. Please try again."
            );

        } finally {
            setReorderingKey("");
        }
    };

    // ======================================
    // FILTER AND SORT ORDERS
    // ======================================

    const filteredOrders = useMemo(() => {
        const sourceOrders = isGuest
            ? guestOrders
            : orders;

        const normalizedSearch = billSearch
            .trim()
            .toLowerCase();

        const startTimestamp = fromDate
            ? new Date(`${fromDate}T00:00:00`).getTime()
            : null;

        const endTimestamp = toDate
            ? new Date(`${toDate}T23:59:59.999`).getTime()
            : null;

        const result = sourceOrders.filter((order) => {
            if (normalizedSearch) {
                const billNumber =
                    getBillNumber(order).toLowerCase();

                if (!billNumber.includes(normalizedSearch)) {
                    return false;
                }
            }

            const orderTimestamp = getValidTimestamp(
                getOrderDate(order)
            );

            if (startTimestamp !== null) {
                if (
                    !orderTimestamp ||
                    orderTimestamp < startTimestamp
                ) {
                    return false;
                }
            }

            if (endTimestamp !== null) {
                if (
                    !orderTimestamp ||
                    orderTimestamp > endTimestamp
                ) {
                    return false;
                }
            }

            return true;
        });

        result.sort((a, b) => {
            const dateA = getValidTimestamp(getOrderDate(a)) || 0;
            const dateB = getValidTimestamp(getOrderDate(b)) || 0;

            return dateB - dateA;
        });

        return result.slice(0, MAX_DISPLAY_ORDERS);

    }, [
        orders,
        guestOrders,
        isGuest,
        billSearch,
        fromDate,
        toDate,
    ]);

    // ======================================
    // CLEAR FILTERS
    // ======================================

    const clearFilters = () => {
        setBillSearch("");
        setFromDate("");
        setToDate("");
    };

    const hasActiveFilters =
        Boolean(billSearch || fromDate || toDate);

    // ======================================
    // CURRENT ORDERS
    // ======================================

    const currentOrders = useMemo(() => {
        if (isGuest) {
            return filteredOrders;
        }

        return filteredOrders.filter(isActiveOrder);
    }, [filteredOrders, isGuest]);

    // ======================================
    // ORDER HISTORY
    // ======================================

    const historyOrders = useMemo(() => {
        if (isGuest) return [];

        return filteredOrders.filter(
            (order) => !isActiveOrder(order)
        );
    }, [filteredOrders, isGuest]);

    // ======================================
    // ORDER CARD
    // ======================================

    const renderOrderCard = (order, index) => {
        const billNumber = getBillNumber(order);
        const status = getOrderStatus(order);
        const isFinal = isFinalOrder(order);
        const orderKey = getOrderKey(order);

        const remainingTime = isGuest && isFinal
            ? getRemainingGuestTime(order, currentTime)
            : null;

        const isReordering = reorderingKey === orderKey;

        return (
            <article
                className={styles.orderCard}
                key={orderKey || index}
            >
                <div className={styles.cardInfo}>
                    <div className={styles.orderNumber}>
                        <span className={styles.receiptIcon}>
                            <Receipt size={17} />
                        </span>

                        <span>{billNumber}</span>
                    </div>

                    <div className={styles.cardDetails}>
                        <span className={styles.amount}>
                            {formatCurrency(getOrderTotal(order))}
                        </span>

                        <span className={styles.date}>
                            <CalendarDays size={14} />
                            {formatDate(getOrderDate(order))}
                        </span>
                    </div>

                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            flexWrap: "wrap",
                            marginTop: "9px",
                        }}
                    >
                        <span
                            className={`${styles.statusBadge} ${getStatusClass(status)}`}
                        >
                            {status}
                        </span>

                        {isGuest && isFinal && remainingTime !== null && (
                            <span
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: "5px",
                                    fontSize: "11px",
                                    fontWeight: 600,
                                    color: "#98702f",
                                    background: "#fff7e8",
                                    border: "1px solid #f1dfbd",
                                    borderRadius: "20px",
                                    padding: "5px 9px",
                                }}
                            >
                                <Clock size={12} />
                                Available for {formatRemainingTime(remainingTime)}
                            </span>
                        )}

                        {isGuest && !isFinal && (
                            <span
                                style={{
                                    fontSize: "11px",
                                    fontWeight: 600,
                                    color: "#24845b",
                                    background: "#eaf7ef",
                                    borderRadius: "20px",
                                    padding: "5px 9px",
                                }}
                            >
                                Active order
                            </span>
                        )}
                    </div>
                </div>

                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        flexWrap: "wrap",
                    }}
                >
                    <button
                        type="button"
                        className={styles.viewButton}
                        onClick={() => setSelectedOrder(order)}
                    >
                        View Details
                        <ChevronRight size={15} />
                    </button>

                    {/* REORDER - LOGGED-IN CUSTOMERS ONLY */}

                    {isLoggedIn && !isGuest && (
                        <button
                            type="button"
                            onClick={() => handleReorder(order)}
                            disabled={Boolean(reorderingKey)}
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "6px",
                                padding: "10px 13px",
                                border: "1px solid #ead7b7",
                                borderRadius: "10px",
                                background: reorderingKey
                                    ? "#f5f1e9"
                                    : "#fff8ed",
                                color: "#94652b",
                                fontSize: "12px",
                                fontWeight: 700,
                                cursor: reorderingKey
                                    ? "not-allowed"
                                    : "pointer",
                                opacity: reorderingKey && !isReordering
                                    ? 0.6
                                    : 1,
                            }}
                        >
                            {isReordering ? (
                                <>
                                    <LoaderCircle
                                        size={15}
                                        className={styles.spin}
                                    />
                                    Adding...
                                </>
                            ) : (
                                <>
                                    <RotateCcw size={15} />
                                    Reorder
                                </>
                            )}
                        </button>
                    )}
                </div>
            </article>
        );
    };

    // ======================================
    // ORDER SECTION
    // ======================================

    const renderOrderSection = (
        title,
        orderList,
        emptyMessage,
        icon
    ) => (
        <section className={styles.section}>
            <div className={styles.sectionHeading}>
                <span className={styles.sectionIcon}>
                    {icon}
                </span>

                <h2>{title}</h2>

                <span className={styles.count}>
                    {orderList.length}
                </span>
            </div>

            {orderList.length > 0 ? (
                <div className={styles.orderList}>
                    {orderList.map((order, index) =>
                        renderOrderCard(order, index)
                    )}
                </div>
            ) : (
                <div className={styles.empty}>
                    <div className={styles.emptyIcon}>
                        <Package size={27} />
                    </div>

                    <p>{emptyMessage}</p>
                </div>
            )}
        </section>
    );

    // ======================================
    // SELECTED ORDER ITEMS
    // ======================================

    const selectedItems = selectedOrder
        ? getItems(selectedOrder)
        : [];

    // ======================================
    // FILTER INPUT STYLE
    // ======================================

    const filterInputStyle = {
        width: "100%",
        minWidth: 0,
        height: "44px",
        padding: "0 12px",
        border: "1px solid #e4e5e7",
        borderRadius: "10px",
        background: "#ffffff",
        color: "#252525",
        fontSize: "14px",
        outline: "none",
        boxSizing: "border-box",
    };

    // ======================================
    // RENDER
    // ======================================

    return (
        <div className={styles.page}>
            <div className={styles.container}>

                {/* HEADER */}

                <header className={styles.header}>
                    <button
                        type="button"
                        className={styles.backButton}
                        onClick={() => navigate(-1)}
                        aria-label="Go back"
                    >
                        <ArrowLeft size={20} />
                    </button>

                    <div className={styles.headerText}>
                        <div className={styles.titleRow}>
                            <Coffee size={21} />
                            <h1>My Orders</h1>
                        </div>

                        <p>Your Chai Chew Tea orders</p>
                    </div>

                    <button
                        type="button"
                        className={styles.refreshButton}
                        onClick={() => loadOrders(false)}
                        disabled={refreshing || loading}
                        aria-label="Refresh orders"
                    >
                        {refreshing ? (
                            <LoaderCircle
                                className={styles.spin}
                                size={19}
                            />
                        ) : (
                            <RefreshCw size={18} />
                        )}
                    </button>
                </header>

                {/* LOADING */}

                {loading ? (
                    <div className={styles.loading}>
                        <LoaderCircle
                            className={styles.spin}
                            size={30}
                        />

                        <p>Loading your orders...</p>
                    </div>
                ) : error ? (

                    <div className={styles.error}>
                        <AlertCircle size={24} />

                        <p>{error}</p>

                        <button
                            onClick={() => loadOrders(true)}
                        >
                            Try Again
                        </button>
                    </div>
                ) : (

                    <>
                        {/* FILTER SECTION */}

                        <section
                            style={{
                                background: "#ffffff",
                                border: "1px solid #ececec",
                                borderRadius: "14px",
                                padding: "16px",
                                marginBottom: "22px",
                                boxShadow: "0 3px 12px rgba(0,0,0,0.03)",
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    gap: "10px",
                                    marginBottom: "14px",
                                    flexWrap: "wrap",
                                }}
                            >
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "8px",
                                        color: "#252525",
                                        fontWeight: 600,
                                        fontSize: "15px",
                                    }}
                                >
                                    <Search size={17} />
                                    Filter Orders
                                </div>

                                <span
                                    style={{
                                        fontSize: "12px",
                                        color: "#777",
                                    }}
                                >
                                    Latest 10 matching orders
                                </span>
                            </div>

                            <div style={{ marginBottom: "12px" }}>
                                <label
                                    htmlFor="billSearch"
                                    style={{
                                        display: "block",
                                        fontSize: "12px",
                                        fontWeight: 600,
                                        color: "#666",
                                        marginBottom: "6px",
                                    }}
                                >
                                    Search Bill Number
                                </label>

                                <div style={{ position: "relative" }}>
                                    <Search
                                        size={17}
                                        style={{
                                            position: "absolute",
                                            left: "12px",
                                            top: "50%",
                                            transform: "translateY(-50%)",
                                            color: "#999",
                                        }}
                                    />

                                    <input
                                        id="billSearch"
                                        type="search"
                                        placeholder="Enter bill number..."
                                        value={billSearch}
                                        onChange={(event) =>
                                            setBillSearch(event.target.value)
                                        }
                                        style={{
                                            ...filterInputStyle,
                                            paddingLeft: "38px",
                                        }}
                                    />
                                </div>
                            </div>

                            <div
                                style={{
                                    display: "grid",
                                    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                                    gap: "12px",
                                }}
                            >
                                <div>
                                    <label
                                        htmlFor="fromDate"
                                        style={{
                                            display: "block",
                                            fontSize: "12px",
                                            fontWeight: 600,
                                            color: "#666",
                                            marginBottom: "6px",
                                        }}
                                    >
                                        From Date
                                    </label>

                                    <input
                                        id="fromDate"
                                        type="date"
                                        value={fromDate}
                                        max={toDate || undefined}
                                        onChange={(event) =>
                                            setFromDate(event.target.value)
                                        }
                                        style={filterInputStyle}
                                    />
                                </div>

                                <div>
                                    <label
                                        htmlFor="toDate"
                                        style={{
                                            display: "block",
                                            fontSize: "12px",
                                            fontWeight: 600,
                                            color: "#666",
                                            marginBottom: "6px",
                                        }}
                                    >
                                        To Date
                                    </label>

                                    <input
                                        id="toDate"
                                        type="date"
                                        value={toDate}
                                        min={fromDate || undefined}
                                        onChange={(event) =>
                                            setToDate(event.target.value)
                                        }
                                        style={filterInputStyle}
                                    />
                                </div>
                            </div>

                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    gap: "10px",
                                    flexWrap: "wrap",
                                    marginTop: "14px",
                                }}
                            >
                                <span
                                    style={{
                                        fontSize: "12px",
                                        color: "#777",
                                    }}
                                >
                                    Showing {filteredOrders.length} of{" "}
                                    {isGuest
                                        ? guestOrders.length
                                        : orders.length}{" "}
                                    available orders
                                </span>

                                <button
                                    type="button"
                                    onClick={clearFilters}
                                    disabled={!hasActiveFilters}
                                    style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        gap: "6px",
                                        border: "1px solid #e6e6e6",
                                        background: hasActiveFilters
                                            ? "#fff8ed"
                                            : "#f7f7f7",
                                        color: hasActiveFilters
                                            ? "#a87328"
                                            : "#999",
                                        borderRadius: "9px",
                                        padding: "9px 13px",
                                        fontSize: "13px",
                                        fontWeight: 600,
                                        cursor: hasActiveFilters
                                            ? "pointer"
                                            : "not-allowed",
                                    }}
                                >
                                    <FilterX size={15} />
                                    Clear Filters
                                </button>
                            </div>
                        </section>

                        {/* GUEST ORDERS */}

                        {isGuest && (
                            <>
                                {renderOrderSection(
                                    "My Guest Orders",
                                    currentOrders,
                                    hasActiveFilters
                                        ? "No guest orders match your filters."
                                        : "You don't have any recent guest orders.",
                                    <Package size={18} />
                                )}

                                <p className={styles.guestNote}>
                                    Your active orders remain visible.
                                    Completed, delivered, cancelled, or
                                    rejected orders remain available for
                                    24 hours after their final status.
                                    Each order has its own expiry time.
                                </p>
                            </>
                        )}

                        {/* LOGGED-IN ORDERS */}

                        {!isGuest && (
                            <>
                                {renderOrderSection(
                                    "Current Orders",
                                    currentOrders,
                                    hasActiveFilters
                                        ? "No current orders match your filters."
                                        : "You don't have any current orders.",
                                    <Package size={18} />
                                )}

                                {renderOrderSection(
                                    "Order History",
                                    historyOrders,
                                    hasActiveFilters
                                        ? "No completed orders match your filters."
                                        : "Your completed orders will appear here.",
                                    <Receipt size={18} />
                                )}
                            </>
                        )}
                    </>
                )}
            </div>

            {/* ======================================
                ORDER DETAILS MODAL
            ====================================== */}

            {selectedOrder && (
                <div
                    className={styles.overlay}
                    onClick={() => setSelectedOrder(null)}
                    role="presentation"
                >
                    <div
                        className={styles.modal}
                        onClick={(event) => event.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="order-details-title"
                    >
                        <div className={styles.modalHeader}>
                            <div className={styles.modalTitleIcon}>
                                <Receipt size={20} />
                            </div>

                            <div className={styles.modalTitle}>
                                <h2 id="order-details-title">
                                    Order Details
                                </h2>

                                <p>
                                    {getBillNumber(selectedOrder)}
                                </p>
                            </div>

                            <button
                                type="button"
                                className={styles.closeButton}
                                onClick={() => setSelectedOrder(null)}
                                aria-label="Close details"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className={styles.modalBody}>

                            <div className={styles.detailSection}>
                                <h3>
                                    <Receipt size={16} />
                                    Order Information
                                </h3>

                                <div className={styles.detailRow}>
                                    <span>Order Number</span>
                                    <strong>
                                        {getBillNumber(selectedOrder)}
                                    </strong>
                                </div>

                                <div className={styles.detailRow}>
                                    <span>Date</span>
                                    <strong>
                                        {formatDate(
                                            getOrderDate(selectedOrder)
                                        )}
                                    </strong>
                                </div>

                                <div className={styles.detailRow}>
                                    <span>Order Status</span>
                                    <strong>
                                        <span
                                            className={`${styles.statusBadge} ${getStatusClass(
                                                getOrderStatus(selectedOrder)
                                            )}`}
                                        >
                                            {getOrderStatus(selectedOrder)}
                                        </span>
                                    </strong>
                                </div>

                                <div className={styles.detailRow}>
                                    <span>Payment Status</span>
                                    <strong>
                                        <span
                                            className={`${styles.statusBadge} ${getStatusClass(
                                                getPaymentStatus(selectedOrder)
                                            )}`}
                                        >
                                            {getPaymentStatus(selectedOrder)}
                                        </span>
                                    </strong>
                                </div>

                                {isGuest && isFinalOrder(selectedOrder) && (
                                    <div className={styles.detailRow}>
                                        <span>Guest order availability</span>

                                        <strong
                                            style={{
                                                color: "#98702f",
                                                fontSize: "12px",
                                            }}
                                        >
                                            {formatRemainingTime(
                                                getRemainingGuestTime(
                                                    selectedOrder,
                                                    currentTime
                                                )
                                            )}{" "}
                                            remaining
                                        </strong>
                                    </div>
                                )}
                            </div>

                            <div className={styles.detailSection}>
                                <h3>
                                    <Coffee size={16} />
                                    Ordered Items
                                </h3>

                                {selectedItems.length > 0 ? (
                                    <div className={styles.itemsList}>
                                        {selectedItems.map((item, index) => (
                                            <div
                                                className={styles.productRow}
                                                key={
                                                    item?.id ??
                                                    item?.productId ??
                                                    index
                                                }
                                            >
                                                <div className={styles.productInfo}>
                                                    <strong>
                                                        {getItemName(item)}
                                                    </strong>

                                                    <span>
                                                        {getItemQuantity(item)}
                                                        {" × "}
                                                        {formatCurrency(
                                                            getItemPrice(item)
                                                        )}
                                                    </span>
                                                </div>

                                                <strong className={styles.itemTotal}>
                                                    {formatCurrency(
                                                        getItemTotal(item)
                                                    )}
                                                </strong>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className={styles.noItems}>
                                        Item details are not available.
                                    </p>
                                )}
                            </div>

                            <div className={styles.totalBox}>
                                <span>
                                    <CreditCard size={18} />
                                    Total Amount
                                </span>

                                <strong>
                                    {formatCurrency(
                                        getOrderTotal(selectedOrder)
                                    )}
                                </strong>
                            </div>

                            {/* REORDER FROM DETAILS MODAL */}

                            {isLoggedIn && !isGuest && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        const order = selectedOrder;
                                        setSelectedOrder(null);
                                        handleReorder(order);
                                    }}
                                    disabled={Boolean(reorderingKey)}
                                    style={{
                                        width: "100%",
                                        minHeight: "46px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        gap: "8px",
                                        border: "none",
                                        borderRadius: "11px",
                                        background: "#9b6a32",
                                        color: "#ffffff",
                                        fontSize: "14px",
                                        fontWeight: 700,
                                        cursor: "pointer",
                                        marginTop: "12px",
                                    }}
                                >
                                    <ShoppingCart size={17} />
                                    Reorder These Items
                                </button>
                            )}

                            <button
                                type="button"
                                className={styles.closeModalButton}
                                onClick={() => setSelectedOrder(null)}
                            >
                                Close Details
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyOrders;
