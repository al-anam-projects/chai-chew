
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Search,
    RefreshCw,
    Plus,
    ClipboardList,
    Clock,
    CheckCircle,
    XCircle,
    Eye,
    X,
    ChevronLeft,
    ChevronRight,
    LoaderCircle,
    Pencil,
    Trash2,
    Save,
    ShoppingBag,
    Ban,
    Printer,
} from "lucide-react";

import orderService from "../../../services/admin/orderService";
import productService from "../../../services/admin/productService";
import businessSettingsService from "../../../services/admin/businessSettingsService";
import styles from "./allorders.module.css";

// ======================================
// CONSTANTS
// ======================================

const FILTERS = [
    { label: "All Orders", value: "ALL", icon: ClipboardList },
    { label: "Accepted", value: "ACCEPTED", icon: Clock },
    { label: "Completed", value: "COMPLETED", icon: CheckCircle },
    { label: "Cancelled", value: "CANCELLED", icon: XCircle },
];

const STATUS_OPTIONS = [
    "ACCEPTED",
    "COMPLETED",
    "CANCELLED",
];

const PAYMENT_OPTIONS = [
    "UNPAID",
    "PAID",
    "PARTIALLY_REFUNDED",
    "REFUNDED",
];

// ======================================
// HELPERS
// ======================================

const formatCurrency = (amount, currency = "INR") =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: currency || "INR",
        maximumFractionDigits: 2,
    }).format(Number(amount || 0));

const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

const getStatusClass = (status) =>
    String(status || "").toLowerCase().replaceAll("_", "-");

const getPageContent = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.content)) return response.content;
    if (Array.isArray(response?.data)) return response.data;
    if (Array.isArray(response?.data?.content)) return response.data.content;
    if (Array.isArray(response?.data?.data?.content)) {
        return response.data.data.content;
    }

    return [];
};

const getProductId = (item) =>
    Number(item.productId ?? item.productIdSnapshot ?? item.product?.id);

const escapeHtml = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
    })[character]);

const buttonStyle = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "7px",
    padding: "9px 12px",
    border: "1px solid #ded6d0",
    borderRadius: "8px",
    background: "#fff",
    color: "#49352a",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: "13px",
};

// ======================================
// COMPONENT
// ======================================

const AllOrders = () => {
    const navigate = useNavigate();

    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const [activeFilter, setActiveFilter] = useState("ALL");

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [actionLoading, setActionLoading] = useState(false);
    const [printing, setPrinting] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [businessSettings, setBusinessSettings] = useState(null);

    // EDIT ORDER
    const [editingOrder, setEditingOrder] = useState(false);
    const [editItems, setEditItems] = useState([]);
    const [products, setProducts] = useState([]);
    const [productsLoading, setProductsLoading] = useState(false);
    const [productSearch, setProductSearch] = useState("");

    // ======================================
    // LOAD BUSINESS SETTINGS
    // ======================================

    useEffect(() => {
        const loadBusinessSettings = async () => {
            try {
                const response =
                    await businessSettingsService.getBusinessSettings();

                setBusinessSettings(response);
            } catch (err) {
                console.error("Unable to load business settings:", err);
            }
        };

        loadBusinessSettings();
    }, []);

    // ======================================
    // DEBOUNCE SEARCH
    // ======================================

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(0);
        }, 350);

        return () => window.clearTimeout(timer);
    }, [search]);

    // ======================================
    // LOAD ORDERS
    // ======================================

    const loadOrders = async (showRefresh = false) => {
        try {
            if (showRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const response = await orderService.getAllOrders(
                page,
                20,
                debouncedSearch
            );

            // Newest orders first on the loaded page.
            const latestFirst = getPageContent(response).sort((a, b) => {
                const dateA = new Date(a.createdAt || 0).getTime();
                const dateB = new Date(b.createdAt || 0).getTime();

                return dateB - dateA;
            });

            setOrders(latestFirst);

            setTotalPages(
                Number(
                    response?.totalPages ??
                    response?.data?.totalPages ??
                    response?.data?.data?.totalPages ??
                    0
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load orders."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadOrders();
    }, [page, debouncedSearch]);

    // ======================================
    // FILTER ORDERS
    // ======================================

    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            return (
                activeFilter === "ALL" ||
                order.orderStatus === activeFilter
            );
        });
    }, [orders, activeFilter]);

    // ======================================
    // COUNTS
    // ======================================

    const counts = useMemo(() => ({
        ALL: orders.length,
        ACCEPTED: orders.filter(
            (order) => order.orderStatus === "ACCEPTED"
        ).length,
        COMPLETED: orders.filter(
            (order) => order.orderStatus === "COMPLETED"
        ).length,
        CANCELLED: orders.filter(
            (order) => order.orderStatus === "CANCELLED"
        ).length,
    }), [orders]);

    // ======================================
    // MESSAGES
    // ======================================

    const showMessage = (message) => {
        setSuccess(message);
        window.setTimeout(() => setSuccess(""), 3000);
    };

    // ======================================
    // VIEW ORDER
    // ======================================

    const openOrder = async (order) => {
        try {
            setError("");

            const response = await orderService.getOrderById(order.id);

            setSelectedOrder(response);
            setEditingOrder(false);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load order details."
            );
        }
    };

    const refreshSelectedOrder = async (orderId) => {
        if (selectedOrder?.id !== orderId) return;

        try {
            const updated = await orderService.getOrderById(orderId);
            setSelectedOrder(updated);
        } catch {
            // Keep existing details if refresh fails.
        }
    };

    // ======================================
    // THERMAL BILL PRINTING - 80MM
    // ======================================

    const printBill = async (order) => {
        if (!order) return;

        let printWindow = null;

        try {
            setPrinting(true);
            setError("");

            printWindow = window.open(
                "",
                "_blank",
                "width=420,height=750"
            );

            if (!printWindow) {
                setError(
                    "Unable to open print window. Please allow pop-ups for this website."
                );
                return;
            }

            let settings = businessSettings;

            if (!settings) {
                settings =
                    await businessSettingsService.getBusinessSettings();

                setBusinessSettings(settings);
            }

            const currency = settings?.currency || "INR";

            const businessName =
                settings?.businessName || "Chai Chew Tea";

            const address = [
                settings?.address,
                settings?.city,
                settings?.state,
                settings?.pincode,
            ].filter(Boolean).join(", ");

            const items = order.items || [];

            const itemRows = items.map((item) => {
                const quantity = Number(item.quantity || 0);
                const price = Number(item.sellingPrice || 0);

                const lineTotal = Number(
                    item.lineSellingTotal ?? quantity * price
                );

                return `
                    <tr>
                        <td class="item-name">
                            ${escapeHtml(item.productName)}
                            <div class="item-sub">
                                ${quantity} × ${escapeHtml(
                                    formatCurrency(price, currency)
                                )}
                            </div>
                        </td>

                        <td class="right">
                            ${escapeHtml(
                                formatCurrency(lineTotal, currency)
                            )}
                        </td>
                    </tr>
                `;
            }).join("");

            const logoHtml = settings?.logoUrl
                ? `
                    <img
                        class="business-logo"
                        src="${escapeHtml(settings.logoUrl)}"
                        alt="Business Logo"
                    />
                `
                : "";

            const footerHtml = settings?.billFooter
                ? `
                    <div class="configured-footer">
                        ${escapeHtml(settings.billFooter).replace(
                            /\n/g,
                            "<br/>"
                        )}
                    </div>
                `
                : "";

            const html = `
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Bill ${escapeHtml(order.billNumber || "")}</title>
                    <meta charset="UTF-8"/>

                    <style>
                        * {
                            box-sizing: border-box;
                        }

                        html,
                        body {
                            width: 100%;
                            margin: 0;
                            padding: 0;
                            background: #fff;
                            color: #000;
                            font-family: Arial, Helvetica, sans-serif;
                        }

                        body {
                            padding: 3mm;
                        }

                        .receipt {
                            width: 100%;
                            max-width: 74mm;
                            margin: 0 auto;
                            font-size: 11px;
                        }

                        .header {
                            text-align: center;
                            margin-bottom: 9px;
                        }

                        .business-logo {
                            display: block;
                            max-width: 65px;
                            max-height: 48px;
                            object-fit: contain;
                            margin: 0 auto 6px;
                        }

                        .business-name {
                            font-size: 18px;
                            font-weight: 800;
                            line-height: 1.2;
                            overflow-wrap: anywhere;
                            margin-bottom: 5px;
                        }

                        .business-info {
                            font-size: 10px;
                            line-height: 1.45;
                            overflow-wrap: anywhere;
                        }

                        .separator {
                            border-top: 1px dashed #000;
                            margin: 8px 0;
                        }

                        .bill-title {
                            text-align: center;
                            font-size: 13px;
                            font-weight: 800;
                            margin: 8px 0;
                        }

                        .meta {
                            display: flex;
                            justify-content: space-between;
                            align-items: flex-start;
                            gap: 7px;
                            margin: 4px 0;
                            font-size: 10px;
                        }

                        .meta strong {
                            flex-shrink: 0;
                        }

                        .meta span {
                            text-align: right;
                            overflow-wrap: anywhere;
                        }

                        table {
                            width: 100%;
                            border-collapse: collapse;
                            table-layout: fixed;
                            margin-top: 7px;
                        }

                        th {
                            text-align: left;
                            font-size: 10px;
                            border-bottom: 1px dashed #000;
                            padding: 6px 0;
                        }

                        td {
                            font-size: 10px;
                            padding: 7px 0;
                            vertical-align: top;
                            overflow-wrap: anywhere;
                        }

                        th:first-child,
                        td:first-child {
                            width: 65%;
                            padding-right: 5px;
                        }

                        th:last-child,
                        td:last-child {
                            width: 35%;
                        }

                        .item-name {
                            font-weight: 700;
                        }

                        .item-sub {
                            font-size: 9px;
                            font-weight: 400;
                            margin-top: 3px;
                        }

                        .right {
                            text-align: right;
                            white-space: nowrap;
                        }

                        .total {
                            display: flex;
                            justify-content: space-between;
                            gap: 8px;
                            font-size: 15px;
                            font-weight: 800;
                            margin-top: 9px;
                        }

                        .payment {
                            text-align: center;
                            font-size: 10px;
                            font-weight: 700;
                            margin-top: 8px;
                        }

                        .footer {
                            text-align: center;
                            margin-top: 10px;
                            line-height: 1.5;
                            overflow-wrap: anywhere;
                        }

                        .configured-footer {
                            font-size: 10px;
                            margin-bottom: 8px;
                            white-space: normal;
                        }

                        .thank-you {
                            font-size: 12px;
                            font-weight: 800;
                        }

                        .come-again {
                            font-size: 12px;
                            font-weight: 800;
                        }

                        @page {
                            size: 80mm auto;
                            margin: 2mm;
                        }

                        @media print {
                            html,
                            body {
                                width: 80mm;
                                margin: 0;
                                padding: 0;
                            }

                            .receipt {
                                width: 74mm;
                                max-width: 74mm;
                                margin: 0 auto;
                            }
                        }
                    </style>
                </head>

                <body>
                    <div class="receipt">

                        <div class="header">
                            ${logoHtml}

                            <div class="business-name">
                                ${escapeHtml(businessName)}
                            </div>

                            <div class="business-info">
                                ${address
                                    ? `${escapeHtml(address)}<br/>`
                                    : ""
                                }

                                ${settings?.email
                                    ? `${escapeHtml(settings.email)}<br/>`
                                    : ""
                                }

                                ${settings?.gstNumber
                                    ? `GSTIN: ${escapeHtml(settings.gstNumber)}`
                                    : ""
                                }
                            </div>
                        </div>

                        <div class="separator"></div>

                        <div class="bill-title">
                            CUSTOMER BILL
                        </div>

                        <div class="meta">
                            <strong>Bill No:</strong>
                            <span>
                                ${escapeHtml(order.billNumber || "—")}
                            </span>
                        </div>

                        <div class="meta">
                            <strong>Date:</strong>
                            <span>
                                ${escapeHtml(formatDate(order.createdAt))}
                            </span>
                        </div>

                        <div class="meta">
                            <strong>Customer:</strong>
                            <span>
                                ${escapeHtml(
                                    order.customerName || "Walk-in Customer"
                                )}
                            </span>
                        </div>

                        <div class="separator"></div>

                        <table>
                            <thead>
                                <tr>
                                    <th>ITEM</th>
                                    <th class="right">AMOUNT</th>
                                </tr>
                            </thead>

                            <tbody>
                                ${itemRows}
                            </tbody>
                        </table>

                        <div class="separator"></div>

                        <div class="total">
                            <span>TOTAL</span>

                            <span>
                                ${escapeHtml(
                                    formatCurrency(
                                        order.totalSellingAmount,
                                        currency
                                    )
                                )}
                            </span>
                        </div>

                        <div class="payment">
                            PAYMENT: ${escapeHtml(
                                String(order.paymentStatus || "UNPAID")
                                    .replaceAll("_", " ")
                            )}
                        </div>

                        <div class="separator"></div>

                        <div class="footer">
                            ${footerHtml}

                            <div class="thank-you">
                                Thank You!
                            </div>

                            <div class="come-again">
                                Come Again!
                            </div>
                        </div>

                    </div>

                    <script>
                        window.onload = function () {
                            const images = Array.from(document.images);

                            Promise.all(
                                images.map((image) => {
                                    if (image.complete) {
                                        return Promise.resolve();
                                    }

                                    return new Promise((resolve) => {
                                        image.onload = resolve;
                                        image.onerror = resolve;
                                    });
                                })
                            ).then(() => {
                                window.focus();
                                window.print();
                            });
                        };
                    </script>
                </body>
                </html>
            `;

            printWindow.document.open();
            printWindow.document.write(html);
            printWindow.document.close();

        } catch (err) {
            if (printWindow && !printWindow.closed) {
                printWindow.close();
            }

            setError(
                err.response?.data?.message ||
                "Unable to prepare bill for printing."
            );
        } finally {
            setPrinting(false);
        }
    };

    // ======================================
    // OPEN EDIT
    // ======================================

    const startEditing = async (order) => {
        try {
            setProductsLoading(true);
            setError("");

            const orderResponse = await orderService.getOrderById(order.id);

            const productResponse =
                await productService.getActiveProducts(0, 100);

            const activeProducts = getPageContent(productResponse);
            const orderItems = orderResponse.items || [];

            const existingProducts = orderItems.map((item) => ({
                id: getProductId(item),
                productName: item.productName,
                sellingCost: Number(item.sellingPrice || 0),
                finalPrice: Number(item.sellingPrice || 0),
                isExistingOrderProduct: true,
            }));

            const mergedProducts = [...activeProducts];

            existingProducts.forEach((existing) => {
                const alreadyExists = mergedProducts.some(
                    (product) =>
                        Number(product.id) === Number(existing.id)
                );

                if (!alreadyExists && existing.id) {
                    mergedProducts.push(existing);
                }
            });

            setProducts(mergedProducts);

            setEditItems(
                orderItems.map((item) => ({
                    productId: getProductId(item),
                    productName: item.productName,
                    quantity: Number(item.quantity || 1),
                    sellingPrice: Number(item.sellingPrice || 0),
                }))
            );

            setSelectedOrder(orderResponse);
            setProductSearch("");
            setEditingOrder(true);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to open order editor."
            );
        } finally {
            setProductsLoading(false);
        }
    };

    // ======================================
    // ADD PRODUCT
    // ======================================

    const addProduct = (product) => {
        const productId = Number(product.id);

        setEditItems((previous) => {
            const existing = previous.find(
                (item) => Number(item.productId) === productId
            );

            if (existing) {
                if (existing.quantity >= 100) return previous;

                return previous.map((item) =>
                    Number(item.productId) === productId
                        ? {
                            ...item,
                            quantity: item.quantity + 1,
                        }
                        : item
                );
            }

            return [
                ...previous,
                {
                    productId,
                    productName: product.productName,
                    quantity: 1,
                    sellingPrice: Number(
                        product.finalPrice ??
                        product.discountedPrice ??
                        product.sellingPrice ??
                        product.sellingCost ??
                        0
                    ),
                },
            ];
        });
    };

    // ======================================
    // CHANGE QUANTITY
    // ======================================

    const changeQuantity = (productId, quantity) => {
        const value = Math.max(
            1,
            Math.min(100, Number(quantity) || 1)
        );

        setEditItems((previous) =>
            previous.map((item) =>
                Number(item.productId) === Number(productId)
                    ? { ...item, quantity: value }
                    : item
            )
        );
    };

    // ======================================
    // REMOVE PRODUCT
    // ======================================

    const removeProduct = (productId) => {
        setEditItems((previous) =>
            previous.filter(
                (item) =>
                    Number(item.productId) !== Number(productId)
            )
        );
    };

    // ======================================
    // PRODUCT SEARCH
    // ======================================

    const availableProducts = useMemo(() => {
        const query = productSearch.trim().toLowerCase();

        return products.filter((product) => {
            const name = String(
                product.productName || ""
            ).toLowerCase();

            const category = String(
                product.category?.categoryName ||
                product.categoryName ||
                ""
            ).toLowerCase();

            return (
                !query ||
                name.includes(query) ||
                category.includes(query)
            );
        });
    }, [products, productSearch]);

    // ======================================
    // EDIT TOTAL PREVIEW
    // ======================================

    const editTotal = useMemo(() => {
        return editItems.reduce(
            (total, item) =>
                total +
                Number(item.sellingPrice || 0) *
                Number(item.quantity || 0),
            0
        );
    }, [editItems]);

    // ======================================
    // SAVE EDITED ORDER
    // ======================================

    const saveEditedOrder = async () => {
        if (!selectedOrder) return;

        if (editItems.length === 0) {
            setError("Please add at least one product.");
            return;
        }

        const invalidItem = editItems.find(
            (item) =>
                !item.productId ||
                !Number.isInteger(Number(item.quantity)) ||
                Number(item.quantity) < 1 ||
                Number(item.quantity) > 100
        );

        if (invalidItem) {
            setError("Product quantity must be between 1 and 100.");
            return;
        }

        const confirmed = window.confirm(
            `Save changes to bill ${
                selectedOrder.billNumber || `#${selectedOrder.id}`
            }?\n\nThe backend will recalculate the order total and profit.`
        );

        if (!confirmed) return;

        try {
            setActionLoading(true);
            setError("");

            const request = {
                items: editItems.map((item) => ({
                    productId: Number(item.productId),
                    quantity: Number(item.quantity),
                })),
            };

            const updated = await orderService.updateOrder(
                selectedOrder.id,
                request
            );

            setSelectedOrder(updated);
            setEditingOrder(false);
            setEditItems([]);

            showMessage("Order updated successfully.");

            await loadOrders(true);
            await refreshSelectedOrder(selectedOrder.id);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update order."
            );
        } finally {
            setActionLoading(false);
        }
    };

    // ======================================
    // UPDATE ORDER STATUS
    // Only cancellation asks for confirmation.
    // ======================================

    const handleStatusUpdate = async (order, orderStatus) => {
        if (!order || order.orderStatus === orderStatus) return;

        if (orderStatus === "CANCELLED") {
            const confirmed = window.confirm(
                `Are you sure you want to cancel bill ${
                    order.billNumber || `#${order.id}`
                }?`
            );

            if (!confirmed) return;
        }

        try {
            setActionLoading(true);
            setError("");

            await orderService.updateOrderStatus(order.id, orderStatus);

            showMessage(
                orderStatus === "CANCELLED"
                    ? "Order cancelled successfully."
                    : "Order status updated successfully."
            );

            await loadOrders(true);
            await refreshSelectedOrder(order.id);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update order status."
            );
        } finally {
            setActionLoading(false);
        }
    };

    // ======================================
    // CANCEL ORDER
    // ======================================

    const handleCancelOrder = async (order) => {
        if (!order || order.orderStatus === "CANCELLED") return;

        const confirmed = window.confirm(
            `Are you sure you want to cancel bill ${
                order.billNumber || `#${order.id}`
            }?`
        );

        if (!confirmed) return;

        try {
            setActionLoading(true);
            setError("");

            await orderService.updateOrderStatus(order.id, "CANCELLED");

            showMessage("Order cancelled successfully.");

            await loadOrders(true);
            await refreshSelectedOrder(order.id);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to cancel order."
            );
        } finally {
            setActionLoading(false);
        }
    };

    // ======================================
    // UPDATE PAYMENT STATUS
    // Only refunds ask for confirmation.
    // ======================================

    const handlePaymentUpdate = async (order, paymentStatus) => {
        if (!order || paymentStatus === order.paymentStatus) return;

        const requiresConfirmation = [
            "PARTIALLY_REFUNDED",
            "REFUNDED",
        ].includes(paymentStatus);

        if (requiresConfirmation) {
            const confirmed = window.confirm(
                paymentStatus === "PARTIALLY_REFUNDED"
                    ? `Are you sure you want to mark bill ${
                        order.billNumber || `#${order.id}`
                    } as partially refunded?`
                    : `Are you sure you want to mark bill ${
                        order.billNumber || `#${order.id}`
                    } as fully refunded?`
            );

            if (!confirmed) return;
        }

        try {
            setActionLoading(true);
            setError("");

            await orderService.updatePaymentStatus(
                order.id,
                paymentStatus
            );

            showMessage(
                requiresConfirmation
                    ? "Refund status updated successfully."
                    : "Payment status updated successfully."
            );

            await loadOrders(true);
            await refreshSelectedOrder(order.id);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update payment status."
            );
        } finally {
            setActionLoading(false);
        }
    };

    // ======================================
    // CLOSE MODAL
    // ======================================

    const closeModal = () => {
        if (actionLoading || printing) return;

        setSelectedOrder(null);
        setEditingOrder(false);
        setEditItems([]);
    };

    // ======================================
    // RENDER
    // ======================================

    return (
        <div className={styles.page}>

            {/* PAGE HEADER */}

            <div className={styles.pageHeader}>
                <div>
                    <div className={styles.breadcrumb}>
                        Dashboard <span>/</span> Orders
                    </div>

                    <h1>Order Management</h1>

                    <p>
                        Manage customer orders, payments and order details.
                    </p>
                </div>

                <div className={styles.headerActions}>
                    <button
                        type="button"
                        className={styles.refreshButton}
                        onClick={() => loadOrders(true)}
                        disabled={refreshing || loading}
                    >
                        <RefreshCw
                            size={17}
                            className={refreshing ? styles.spinning : ""}
                        />
                        Refresh
                    </button>

                    <button
                        type="button"
                        className={styles.createButton}
                        onClick={() => navigate("/admin/orders/create")}
                    >
                        <Plus size={19} />
                        Create Order
                    </button>
                </div>
            </div>

            {/* MESSAGES */}

            {error && (
                <div className={styles.errorMessage}>
                    <XCircle size={17} />
                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={() => setError("")}
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {success && (
                <div className={styles.successMessage}>
                    <CheckCircle size={17} />
                    {success}
                </div>
            )}

            {/* SUMMARY CARDS */}

            <div className={styles.summaryGrid}>
                <div className={styles.summaryCard}>
                    <div className={`${styles.summaryIcon} ${styles.iconBrown}`}>
                        <ClipboardList size={21} />
                    </div>
                    <div>
                        <span>Orders on this page</span>
                        <h2>{orders.length}</h2>
                    </div>
                </div>

                <div className={styles.summaryCard}>
                    <div className={`${styles.summaryIcon} ${styles.iconBlue}`}>
                        <Clock size={21} />
                    </div>
                    <div>
                        <span>Accepted</span>
                        <h2>{counts.ACCEPTED}</h2>
                    </div>
                </div>

                <div className={styles.summaryCard}>
                    <div className={`${styles.summaryIcon} ${styles.iconGreen}`}>
                        <CheckCircle size={21} />
                    </div>
                    <div>
                        <span>Completed</span>
                        <h2>{counts.COMPLETED}</h2>
                    </div>
                </div>

                <div className={styles.summaryCard}>
                    <div className={`${styles.summaryIcon} ${styles.iconOrange}`}>
                        <XCircle size={21} />
                    </div>
                    <div>
                        <span>Cancelled</span>
                        <h2>{counts.CANCELLED}</h2>
                    </div>
                </div>
            </div>

            {/* ORDERS SECTION */}

            <section className={styles.orderSection}>
                <div className={styles.sectionHeader}>
                    <div>
                        <h2>All Orders</h2>
                        <p>Search by bill number and filter orders.</p>
                    </div>

                    <div className={styles.pageIndicator}>
                        Page {page + 1}
                        {totalPages > 0 && ` of ${totalPages}`}
                    </div>
                </div>

                {/* FILTERS */}

                <div className={styles.filterBar}>
                    {FILTERS.map((filter) => {
                        const Icon = filter.icon;

                        return (
                            <button
                                type="button"
                                key={filter.value}
                                className={`${styles.filterButton} ${
                                    activeFilter === filter.value
                                        ? styles.filterActive
                                        : ""
                                }`}
                                onClick={() => setActiveFilter(filter.value)}
                            >
                                <Icon size={16} />
                                {filter.label}
                                <span>{counts[filter.value] || 0}</span>
                            </button>
                        );
                    })}
                </div>

                {/* SEARCH */}

                <div className={styles.toolbar}>
                    <div className={styles.searchBox}>
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search bill number..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch("")}
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    <span className={styles.resultCount}>
                        {filteredOrders.length} orders shown
                    </span>
                </div>

                {/* ORDERS TABLE */}

                <div className={styles.tableWrapper}>
                    <table className={styles.orderTable}>
                        <thead>
                            <tr>
                                <th>BILL NUMBER</th>
                                <th>CUSTOMER</th>
                                <th>SOURCE</th>
                                <th>AMOUNT</th>
                                <th>ORDER STATUS</th>
                                <th>PAYMENT</th>
                                <th>DATE</th>
                                <th>ACTION</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="8" className={styles.loadingCell}>
                                        <LoaderCircle
                                            className={styles.spinning}
                                            size={25}
                                        />
                                        <span>Loading orders...</span>
                                    </td>
                                </tr>
                            ) : filteredOrders.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className={styles.emptyCell}>
                                        <ClipboardList size={35} />
                                        <strong>No orders found</strong>
                                        <span>
                                            Try another bill number or status filter.
                                        </span>
                                    </td>
                                </tr>
                            ) : (
                                filteredOrders.map((order) => (
                                    <tr key={order.id}>
                                        <td>
                                            <div className={styles.orderNumber}>
                                                {order.billNumber || "No bill number"}
                                            </div>
                                            <small>Order ID: #{order.id}</small>
                                        </td>

                                        <td>
                                            <strong className={styles.customerName}>
                                                {order.customerName || "Walk-in Customer"}
                                            </strong>
                                            <small>
                                                {order.phoneNumber || "No phone number"}
                                            </small>
                                        </td>

                                        <td>
                                            <span className={styles.sourceBadge}>
                                                {order.orderSource || "QR"}
                                            </span>
                                        </td>

                                        <td>
                                            <strong className={styles.amount}>
                                                {formatCurrency(order.totalSellingAmount)}
                                            </strong>
                                        </td>

                                        <td>
                                            <span
                                                className={`${styles.statusBadge} ${
                                                    styles[getStatusClass(order.orderStatus)]
                                                }`}
                                            >
                                                {String(order.orderStatus || "UNKNOWN")
                                                    .replaceAll("_", " ")}
                                            </span>
                                        </td>

                                        <td>
                                            <span
                                                className={`${styles.paymentBadge} ${
                                                    styles[getStatusClass(order.paymentStatus)]
                                                }`}
                                            >
                                                {String(order.paymentStatus || "UNKNOWN")
                                                    .replaceAll("_", " ")}
                                            </span>
                                        </td>

                                        <td>
                                            <span className={styles.dateText}>
                                                {formatDate(order.createdAt)}
                                            </span>
                                        </td>

                                        <td>
                                            <div
                                                style={{
                                                    display: "flex",
                                                    gap: "6px",
                                                    alignItems: "center",
                                                    flexWrap: "wrap",
                                                }}
                                            >
                                                <button
                                                    type="button"
                                                    className={styles.viewButton}
                                                    onClick={() => openOrder(order)}
                                                    title="View order"
                                                >
                                                    <Eye size={15} />
                                                </button>

                                                <button
                                                    type="button"
                                                    style={{
                                                        ...buttonStyle,
                                                        color: "#8b5522",
                                                        borderColor: "#e8d4bd",
                                                    }}
                                                    onClick={() => startEditing(order)}
                                                    title="Edit order"
                                                >
                                                    <Pencil size={15} />
                                                    Edit
                                                </button>

                                                {order.orderStatus !== "CANCELLED" && (
                                                    <button
                                                        type="button"
                                                        style={{
                                                            ...buttonStyle,
                                                            color: "#b42318",
                                                            borderColor: "#f0c7c4",
                                                        }}
                                                        onClick={() => handleCancelOrder(order)}
                                                        title="Cancel order"
                                                    >
                                                        <Ban size={15} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* PAGINATION */}

                <div className={styles.pagination}>
                    <button
                        type="button"
                        onClick={() =>
                            setPage((previous) => Math.max(0, previous - 1))
                        }
                        disabled={page === 0 || loading}
                    >
                        <ChevronLeft size={17} />
                        Previous
                    </button>

                    <span>
                        Page {page + 1}
                        {totalPages > 0 && ` / ${totalPages}`}
                    </span>

                    <button
                        type="button"
                        onClick={() => setPage((previous) => previous + 1)}
                        disabled={
                            loading ||
                            (totalPages > 0 && page + 1 >= totalPages) ||
                            (totalPages === 0 && orders.length < 20)
                        }
                    >
                        Next
                        <ChevronRight size={17} />
                    </button>
                </div>
            </section>

            {/* ORDER DETAILS MODAL */}

            {selectedOrder && !editingOrder && (
                <div
                    className={styles.modalOverlay}
                    onClick={closeModal}
                >
                    <div
                        className={styles.modal}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className={styles.modalHeader}>
                            <div>
                                <h2>
                                    {selectedOrder.billNumber || `Order #${selectedOrder.id}`}
                                </h2>
                                <p>Order ID: #{selectedOrder.id}</p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={actionLoading || printing}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className={styles.modalBody}>
                            <div className={styles.detailGrid}>
                                <div>
                                    <span>Bill Number</span>
                                    <strong>{selectedOrder.billNumber || "—"}</strong>
                                </div>

                                <div>
                                    <span>Customer</span>
                                    <strong>
                                        {selectedOrder.customerName || "Walk-in Customer"}
                                    </strong>
                                </div>

                                <div>
                                    <span>Phone</span>
                                    <strong>
                                        {selectedOrder.phoneNumber || "Not provided"}
                                    </strong>
                                </div>

                                <div>
                                    <span>Order source</span>
                                    <strong>{selectedOrder.orderSource || "QR"}</strong>
                                </div>

                                <div>
                                    <span>Created at</span>
                                    <strong>{formatDate(selectedOrder.createdAt)}</strong>
                                </div>

                                <div>
                                    <span>Order status</span>
                                    <strong>{selectedOrder.orderStatus}</strong>
                                </div>

                                <div>
                                    <span>Payment status</span>
                                    <strong>{selectedOrder.paymentStatus}</strong>
                                </div>

                                <div>
                                    <span>Preparing cost</span>
                                    <strong>
                                        {formatCurrency(selectedOrder.totalPreparingCost)}
                                    </strong>
                                </div>

                                <div>
                                    <span>Estimated profit</span>
                                    <strong>
                                        {formatCurrency(selectedOrder.estimatedProfit)}
                                    </strong>
                                </div>
                            </div>

                            <div className={styles.itemsSection}>
                                <h3>Order Items</h3>

                                {(selectedOrder.items || []).map((item, index) => (
                                    <div
                                        className={styles.orderItem}
                                        key={`${item.productId}-${index}`}
                                    >
                                        <div>
                                            <strong>{item.productName}</strong>
                                            <span>
                                                {item.quantity} ×{" "}
                                                {formatCurrency(item.sellingPrice)}
                                            </span>
                                        </div>

                                        <strong>
                                            {formatCurrency(
                                                item.lineSellingTotal ??
                                                Number(item.sellingPrice || 0) *
                                                Number(item.quantity || 0)
                                            )}
                                        </strong>
                                    </div>
                                ))}
                            </div>

                            <div className={styles.totalRow}>
                                <span>Total Amount</span>
                                <strong>
                                    {formatCurrency(selectedOrder.totalSellingAmount)}
                                </strong>
                            </div>

                            {Number(selectedOrder.refundAmount || 0) > 0 && (
                                <div className={styles.refundDetails}>
                                    <h3>Refund Details</h3>

                                    <p>
                                        Refund amount:{" "}
                                        <strong>
                                            {formatCurrency(selectedOrder.refundAmount)}
                                        </strong>
                                    </p>

                                    <p>
                                        Refund reason: {selectedOrder.refundReason || "—"}
                                    </p>

                                    <p>
                                        Refund date: {formatDate(selectedOrder.refundedAt)}
                                    </p>

                                    <p>
                                        Refund method: {selectedOrder.refundMethod || "—"}
                                    </p>
                                </div>
                            )}

                            {/* STATUS CONTROLS */}

                            <div className={styles.statusControls}>
                                <div>
                                    <label>Order Status</label>

                                    <select
                                        style={buttonStyle}
                                        value={selectedOrder.orderStatus}
                                        disabled={actionLoading}
                                        onChange={(event) =>
                                            handleStatusUpdate(
                                                selectedOrder,
                                                event.target.value
                                            )
                                        }
                                    >
                                        {STATUS_OPTIONS.map((status) => (
                                            <option key={status} value={status}>
                                                {status.replaceAll("_", " ")}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label>Payment Status</label>

                                    <select
                                        style={buttonStyle}
                                        value={selectedOrder.paymentStatus}
                                        disabled={actionLoading}
                                        onChange={(event) =>
                                            handlePaymentUpdate(
                                                selectedOrder,
                                                event.target.value
                                            )
                                        }
                                    >
                                        {PAYMENT_OPTIONS.map((status) => (
                                            <option key={status} value={status}>
                                                {status.replaceAll("_", " ")}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <p
                                style={{
                                    fontSize: "12px",
                                    color: "#88796f",
                                    marginTop: "12px",
                                }}
                            >
                                Normal status changes are saved immediately.
                                Cancellation and refund status changes require confirmation.
                                Status changes do not automatically collect or return money.
                            </p>
                        </div>

                        <div className={styles.modalFooter}>
                            <button
                                type="button"
                                className={styles.closeButton}
                                onClick={closeModal}
                                disabled={actionLoading || printing}
                            >
                                Close
                            </button>

                            <button
                                type="button"
                                style={{
                                    ...buttonStyle,
                                    color: "#fff",
                                    background: "#49352a",
                                    borderColor: "#49352a",
                                }}
                                onClick={() => printBill(selectedOrder)}
                                disabled={printing}
                            >
                                {printing ? (
                                    <LoaderCircle size={16} />
                                ) : (
                                    <Printer size={16} />
                                )}
                                {printing ? "Preparing..." : "Print Bill"}
                            </button>

                            <button
                                type="button"
                                style={{
                                    ...buttonStyle,
                                    background: "#8b5522",
                                    color: "#fff",
                                    borderColor: "#8b5522",
                                }}
                                onClick={() => startEditing(selectedOrder)}
                                disabled={productsLoading || actionLoading}
                            >
                                <Pencil size={16} />
                                Edit Order
                            </button>

                            {selectedOrder.orderStatus !== "CANCELLED" && (
                                <button
                                    type="button"
                                    style={{
                                        ...buttonStyle,
                                        background: "#b42318",
                                        color: "#fff",
                                        borderColor: "#b42318",
                                    }}
                                    onClick={() => handleCancelOrder(selectedOrder)}
                                    disabled={actionLoading}
                                >
                                    <Ban size={16} />
                                    Cancel Order
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* EDIT ORDER MODAL */}

            {editingOrder && selectedOrder && (
                <div
                    className={styles.modalOverlay}
                    onClick={() => {
                        if (!actionLoading) setEditingOrder(false);
                    }}
                >
                    <div
                        className={styles.modal}
                        style={{ maxWidth: "850px", width: "95%" }}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className={styles.modalHeader}>
                            <div>
                                <h2>
                                    <Pencil size={19} />
                                    {" "}Edit Order
                                </h2>

                                <p>
                                    {selectedOrder.billNumber || `Order #${selectedOrder.id}`}
                                    {" "}·{" "}
                                    {selectedOrder.orderStatus}
                                    {" "}·{" "}
                                    {selectedOrder.paymentStatus}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setEditingOrder(false)}
                                disabled={actionLoading}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className={styles.modalBody}>
                            <div
                                style={{
                                    padding: "12px 14px",
                                    background: "#fff8ed",
                                    border: "1px solid #ead8bd",
                                    borderRadius: "10px",
                                    marginBottom: "18px",
                                    color: "#76502e",
                                    fontSize: "13px",
                                }}
                            >
                                You can edit this order regardless of its order status
                                or payment status. Its existing status will be preserved.
                            </div>

                            <h3 style={{ marginBottom: "12px" }}>
                                <ShoppingBag size={17} />
                                {" "}Current Order Items
                            </h3>

                            {editItems.length === 0 ? (
                                <div className={styles.emptyCell}>
                                    No products added yet.
                                </div>
                            ) : (
                                <div
                                    style={{
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: "10px",
                                    }}
                                >
                                    {editItems.map((item) => (
                                        <div
                                            key={item.productId}
                                            style={{
                                                display: "grid",
                                                gridTemplateColumns:
                                                    "minmax(0, 1fr) 100px 100px 40px",
                                                alignItems: "center",
                                                gap: "12px",
                                                padding: "12px",
                                                border: "1px solid #eee3db",
                                                borderRadius: "10px",
                                                background: "#fff",
                                            }}
                                        >
                                            <div>
                                                <strong>{item.productName}</strong>

                                                <div
                                                    style={{
                                                        fontSize: "12px",
                                                        color: "#88796f",
                                                        marginTop: "4px",
                                                    }}
                                                >
                                                    {formatCurrency(item.sellingPrice)}
                                                    {" "}reference price
                                                </div>
                                            </div>

                                            <div>
                                                <label
                                                    style={{
                                                        display: "block",
                                                        fontSize: "11px",
                                                        marginBottom: "5px",
                                                    }}
                                                >
                                                    Quantity
                                                </label>

                                                <input
                                                    type="number"
                                                    min="1"
                                                    max="100"
                                                    value={item.quantity}
                                                    disabled={actionLoading}
                                                    onChange={(event) =>
                                                        changeQuantity(
                                                            item.productId,
                                                            event.target.value
                                                        )
                                                    }
                                                    style={{
                                                        ...buttonStyle,
                                                        width: "100%",
                                                        padding: "8px",
                                                    }}
                                                />
                                            </div>

                                            <strong>
                                                {formatCurrency(
                                                    item.sellingPrice * item.quantity
                                                )}
                                            </strong>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeProduct(item.productId)
                                                }
                                                disabled={actionLoading}
                                                title="Remove product"
                                                style={{
                                                    ...buttonStyle,
                                                    color: "#b42318",
                                                    padding: "9px",
                                                }}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* ADD PRODUCTS */}

                            <div style={{ marginTop: "25px" }}>
                                <h3 style={{ marginBottom: "12px" }}>
                                    <Plus size={17} />
                                    {" "}Add Products
                                </h3>

                                <div
                                    style={{
                                        position: "relative",
                                        marginBottom: "12px",
                                    }}
                                >
                                    <Search
                                        size={17}
                                        style={{
                                            position: "absolute",
                                            left: "12px",
                                            top: "50%",
                                            transform: "translateY(-50%)",
                                            color: "#8c817a",
                                        }}
                                    />

                                    <input
                                        type="text"
                                        placeholder="Search products..."
                                        value={productSearch}
                                        onChange={(event) =>
                                            setProductSearch(event.target.value)
                                        }
                                        style={{
                                            ...buttonStyle,
                                            width: "100%",
                                            paddingLeft: "38px",
                                            textAlign: "left",
                                        }}
                                    />
                                </div>

                                {productsLoading ? (
                                    <div className={styles.loadingCell}>
                                        <LoaderCircle className={styles.spinning} />
                                        Loading products...
                                    </div>
                                ) : (
                                    <div
                                        style={{
                                            display: "grid",
                                            gridTemplateColumns:
                                                "repeat(auto-fill, minmax(180px, 1fr))",
                                            gap: "10px",
                                            maxHeight: "220px",
                                            overflowY: "auto",
                                            padding: "2px",
                                        }}
                                    >
                                        {availableProducts.map((product) => {
                                            const alreadyAdded = editItems.some(
                                                (item) =>
                                                    Number(item.productId) ===
                                                    Number(product.id)
                                            );

                                            const price = Number(
                                                product.finalPrice ??
                                                product.discountedPrice ??
                                                product.sellingPrice ??
                                                product.sellingCost ??
                                                0
                                            );

                                            return (
                                                <button
                                                    type="button"
                                                    key={product.id}
                                                    disabled={actionLoading}
                                                    onClick={() => addProduct(product)}
                                                    style={{
                                                        textAlign: "left",
                                                        padding: "12px",
                                                        border: "1px solid #eadfd6",
                                                        borderRadius: "10px",
                                                        background: alreadyAdded
                                                            ? "#fff8ed"
                                                            : "#fff",
                                                        cursor: "pointer",
                                                    }}
                                                >
                                                    <strong
                                                        style={{
                                                            display: "block",
                                                            color: "#49352a",
                                                        }}
                                                    >
                                                        {product.productName}
                                                    </strong>

                                                    <span
                                                        style={{
                                                            display: "block",
                                                            fontSize: "12px",
                                                            color: "#88796f",
                                                            marginTop: "5px",
                                                        }}
                                                    >
                                                        {formatCurrency(price)}
                                                    </span>

                                                    <span
                                                        style={{
                                                            display: "block",
                                                            fontSize: "12px",
                                                            color: "#8b5522",
                                                            marginTop: "7px",
                                                            fontWeight: 600,
                                                        }}
                                                    >
                                                        {alreadyAdded
                                                            ? "Add one more +"
                                                            : "Add product +"}
                                                    </span>
                                                </button>
                                            );
                                        })}

                                        {availableProducts.length === 0 && (
                                            <p>No matching products found.</p>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* TOTAL PREVIEW */}

                            <div
                                style={{
                                    marginTop: "22px",
                                    padding: "16px",
                                    borderRadius: "10px",
                                    background: "#f8f3ef",
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    gap: "12px",
                                }}
                            >
                                <div>
                                    <strong>Estimated item total</strong>

                                    <p
                                        style={{
                                            fontSize: "12px",
                                            color: "#88796f",
                                            marginTop: "4px",
                                        }}
                                    >
                                        Final prices, discounts, preparation cost and
                                        profit are recalculated by the backend.
                                    </p>
                                </div>

                                <strong
                                    style={{
                                        fontSize: "20px",
                                        color: "#8b5522",
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    {formatCurrency(editTotal)}
                                </strong>
                            </div>

                            {selectedOrder.paymentStatus !== "UNPAID" && (
                                <div
                                    style={{
                                        marginTop: "14px",
                                        padding: "12px",
                                        borderRadius: "9px",
                                        background: "#fff3f0",
                                        color: "#9b3528",
                                        fontSize: "13px",
                                    }}
                                >
                                    This order has payment status{" "}
                                    {selectedOrder.paymentStatus}. Editing its products
                                    recalculates the order total, but does not
                                    automatically collect additional money or process
                                    a refund. Handle any difference separately.
                                </div>
                            )}
                        </div>

                        {/* EDIT FOOTER */}

                        <div className={styles.modalFooter}>
                            <button
                                type="button"
                                className={styles.closeButton}
                                onClick={() => setEditingOrder(false)}
                                disabled={actionLoading}
                            >
                                Back
                            </button>

                            <button
                                type="button"
                                style={{
                                    ...buttonStyle,
                                    background: "#8b5522",
                                    color: "#fff",
                                    borderColor: "#8b5522",
                                    padding: "11px 18px",
                                }}
                                onClick={saveEditedOrder}
                                disabled={
                                    actionLoading ||
                                    productsLoading ||
                                    editItems.length === 0
                                }
                            >
                                {actionLoading ? (
                                    <LoaderCircle
                                        size={17}
                                        className={styles.spinning}
                                    />
                                ) : (
                                    <Save size={17} />
                                )}

                                {actionLoading
                                    ? "Saving..."
                                    : "Save Changes"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AllOrders;
