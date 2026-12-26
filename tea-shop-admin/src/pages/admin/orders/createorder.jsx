
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    ArrowLeft,
    Search,
    Plus,
    Minus,
    Trash2,
    ShoppingBag,
    Coffee,
    User,
    Phone,
    Receipt,
    CheckCircle,
    LoaderCircle,
    X,
    CreditCard,
} from "lucide-react";

import productService from "../../../services/admin/productService";
import orderService from "../../../services/admin/orderService";

import styles from "./createorder.module.css";

// =========================================
// HELPERS
// =========================================

const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(Number(amount || 0));

const getPageContent = (response) => {
    if (Array.isArray(response)) return response;

    if (Array.isArray(response?.content)) {
        return response.content;
    }

    if (Array.isArray(response?.data)) {
        return response.data;
    }

    return [];
};

// =========================================
// PRODUCT FINAL PRICE
// =========================================

const getFinalPrice = (product) => {
    const sellingPrice = Number(product.sellingCost || 0);
    const discountValue = Number(product.discountValue || 0);

    if (
        !product.discountType ||
        !product.discountStartDate ||
        !product.discountEndDate ||
        !discountValue
    ) {
        return sellingPrice;
    }

    const now = new Date();
    const start = new Date(product.discountStartDate);
    const end = new Date(product.discountEndDate);

    if (now < start || now >= end) {
        return sellingPrice;
    }

    let discount = 0;

    if (product.discountType === "PERCENTAGE") {
        discount = sellingPrice * discountValue / 100;
    } else if (product.discountType === "FIXED") {
        discount = discountValue;
    }

    discount = Math.min(discount, sellingPrice);

    return Math.max(0, sellingPrice - discount);
};

// =========================================
// COMPONENT
// =========================================

const CreateOrder = () => {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);

    const [customerName, setCustomerName] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");

    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [createdBillNumber, setCreatedBillNumber] = useState("");

    // =========================================
    // LOAD PRODUCTS
    // =========================================

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await productService.getActiveProducts(0, 100);

            const result = getPageContent(response);

            setProducts(
                result.filter(
                    (product) =>
                        product.active !== false &&
                        product.available !== false
                )
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load products. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    // =========================================
    // FILTER PRODUCTS
    // =========================================

    const filteredProducts = useMemo(() => {
        const searchText = search.trim().toLowerCase();

        return products.filter((product) => {
            if (!searchText) return true;

            return (
                String(product.productName || "")
                    .toLowerCase()
                    .includes(searchText) ||
                String(
                    product.category?.categoryName ||
                    product.categoryName ||
                    ""
                )
                    .toLowerCase()
                    .includes(searchText)
            );
        });
    }, [products, search]);

    // =========================================
    // ADD TO CART
    // =========================================

    const addToCart = (product) => {
        if (submitting) return;

        setCart((previous) => {
            const existing = previous.find(
                (item) => item.productId === product.id
            );

            if (existing) {
                return previous.map((item) =>
                    item.productId === product.id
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
                    productId: product.id,
                    productName: product.productName,
                    sellingPrice: getFinalPrice(product),
                    quantity: 1,
                    image: product.mainImageUrl,
                },
            ];
        });
    };

    // =========================================
    // UPDATE QUANTITY
    // =========================================

    const updateQuantity = (productId, change) => {
        if (submitting) return;

        setCart((previous) =>
            previous
                .map((item) =>
                    item.productId === productId
                        ? {
                            ...item,
                            quantity: item.quantity + change,
                        }
                        : item
                )
                .filter((item) => item.quantity > 0)
        );
    };

    // =========================================
    // REMOVE ITEM
    // =========================================

    const removeFromCart = (productId) => {
        if (submitting) return;

        setCart((previous) =>
            previous.filter(
                (item) => item.productId !== productId
            )
        );
    };

    // =========================================
    // CLEAR CART
    // =========================================

    const clearCart = () => {
        if (submitting) return;
        setCart([]);
    };

    // =========================================
    // TOTALS
    // =========================================

    const totalQuantity = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const totalAmount = cart.reduce(
        (total, item) =>
            total + item.sellingPrice * item.quantity,
        0
    );

    // =========================================
    // CREATE ORDER
    // BILL NUMBER GENERATED BY BACKEND
    // =========================================

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (submitting) return;

        setError("");
        setSuccess("");
        setCreatedBillNumber("");

        if (cart.length === 0) {
            setError("Please add at least one product to the order.");
            return;
        }

        const cleanName = customerName.trim();
        const cleanPhone = phoneNumber.trim();

        if (cleanName.length > 100) {
            setError("Customer name cannot exceed 100 characters.");
            return;
        }

        if (cleanPhone && !/^[0-9]{10}$/.test(cleanPhone)) {
            setError("Phone number must contain exactly 10 digits.");
            return;
        }

        const orderData = {
            customerName: cleanName || null,
            phoneNumber: cleanPhone || null,

            items: cart.map((item) => ({
                productId: item.productId,
                quantity: item.quantity,
            })),
        };

        try {
            setSubmitting(true);

            const response = await orderService.createAdminOrder(orderData);

            const createdOrder = response?.data || response;

            const billNumber = createdOrder?.billNumber;

            if (!createdOrder?.id || !billNumber) {
                throw new Error(
                    "The server did not return the order ID or bill number."
                );
            }

            setCreatedBillNumber(billNumber);

            setSuccess(
                "Counter order created successfully."
            );

            setCart([]);
            setCustomerName("");
            setPhoneNumber("");

            window.setTimeout(() => {
                navigate("/admin/orders");
            }, 2000);

        } catch (err) {
            console.error("Create order error:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Unable to create order. Please check the products and try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // =========================================
    // UI
    // =========================================

    return (
        <div className={styles.page}>

            {/* PAGE HEADER */}

            <div className={styles.pageHeader}>
                <div>
                    <div className={styles.breadcrumb}>
                        Dashboard <span>/</span> Orders <span>/</span> Create Order
                    </div>

                    <h1>Create Counter Order</h1>

                    <p>
                        Add products and create a new shop counter order.
                    </p>
                </div>

                <button
                    type="button"
                    className={styles.backButton}
                    onClick={() => navigate("/admin/orders")}
                >
                    <ArrowLeft size={17} />
                    Back to Orders
                </button>
            </div>

            {/* ERROR */}

            {error && (
                <div className={styles.errorMessage}>
                    <X size={17} />

                    {error}

                    <button
                        type="button"
                        onClick={() => setError("")}
                    >
                        <X size={15} />
                    </button>
                </div>
            )}

            {/* SUCCESS */}

            {success && (
                <div className={styles.successMessage}>
                    <CheckCircle size={18} />

                    <div>
                        <strong>{success}</strong>

                        {createdBillNumber && (
                            <div>
                                Bill No: {createdBillNumber}
                            </div>
                        )}
                    </div>
                </div>
            )}

            <form
                onSubmit={handleSubmit}
                className={styles.orderLayout}
            >

                {/* ================================= */}
                {/* PRODUCTS */}
                {/* ================================= */}

                <section className={styles.productSection}>

                    <div className={styles.sectionHeader}>
                        <div>
                            <h2>Select Products</h2>

                            <p>
                                Choose products to add to this order.
                            </p>
                        </div>

                        <span className={styles.productCount}>
                            {products.length} Products
                        </span>
                    </div>

                    {/* SEARCH */}

                    <div className={styles.searchBox}>
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search products..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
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

                    {/* PRODUCT LOADING */}

                    {loading ? (
                        <div className={styles.loadingState}>
                            <LoaderCircle
                                size={28}
                                className={styles.spinning}
                            />

                            <span>Loading products...</span>
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className={styles.emptyState}>
                            <Coffee size={38} />

                            <strong>No products found</strong>

                            <span>
                                There are no matching active and available products.
                            </span>
                        </div>
                    ) : (

                        /* PRODUCT GRID */

                        <div className={styles.productGrid}>
                            {filteredProducts.map((product) => {
                                const quantity =
                                    cart.find(
                                        (item) =>
                                            item.productId === product.id
                                    )?.quantity || 0;

                                const price = getFinalPrice(product);

                                const hasDiscount =
                                    price < Number(product.sellingCost || 0);

                                return (
                                    <article
                                        className={styles.productCard}
                                        key={product.id}
                                    >

                                        <div className={styles.productImage}>
                                            {product.mainImageUrl ? (
                                                <img
                                                    src={product.mainImageUrl}
                                                    alt={product.productName}
                                                />
                                            ) : (
                                                <Coffee size={32} />
                                            )}

                                            {quantity > 0 && (
                                                <span className={styles.quantityBadge}>
                                                    {quantity} in cart
                                                </span>
                                            )}
                                        </div>

                                        <div className={styles.productInfo}>
                                            <h3>
                                                {product.productName}
                                            </h3>

                                            <span className={styles.category}>
                                                {product.category?.categoryName ||
                                                    product.categoryName ||
                                                    "Chai Chew Menu"}
                                            </span>

                                            <div className={styles.priceRow}>
                                                <strong>
                                                    {formatCurrency(price)}
                                                </strong>

                                                {hasDiscount && (
                                                    <del>
                                                        {formatCurrency(
                                                            product.sellingCost
                                                        )}
                                                    </del>
                                                )}
                                            </div>

                                            <button
                                                type="button"
                                                className={`${styles.addButton} ${
                                                    quantity > 0
                                                        ? styles.addedButton
                                                        : ""
                                                }`}
                                                onClick={() =>
                                                    addToCart(product)
                                                }
                                                disabled={submitting}
                                            >
                                                <Plus size={16} />

                                                {quantity > 0
                                                    ? "Add More"
                                                    : "Add to Order"}
                                            </button>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* ================================= */}
                {/* CART */}
                {/* ================================= */}

                <aside className={styles.cartSection}>

                    {/* CART HEADER */}

                    <div className={styles.cartHeader}>
                        <div className={styles.cartTitle}>
                            <div className={styles.cartIcon}>
                                <ShoppingBag size={20} />
                            </div>

                            <div>
                                <h2>Current Order</h2>

                                <span>
                                    {totalQuantity} items selected
                                </span>
                            </div>
                        </div>

                        {cart.length > 0 && (
                            <button
                                type="button"
                                className={styles.clearButton}
                                onClick={clearCart}
                                disabled={submitting}
                            >
                                Clear
                            </button>
                        )}
                    </div>

                    {/* ================================= */}
                    {/* CUSTOMER DETAILS */}
                    {/* ================================= */}

                    <div className={styles.customerSection}>
                        <h3>
                            <User size={16} />
                            Customer Details
                        </h3>

                        <label htmlFor="customerName">
                            Customer Name <span>Optional</span>
                        </label>

                        <input
                            id="customerName"
                            type="text"
                            maxLength={100}
                            placeholder="Enter customer name"
                            value={customerName}
                            onChange={(event) =>
                                setCustomerName(event.target.value)
                            }
                            disabled={submitting}
                        />

                        <label htmlFor="phoneNumber">
                            Phone Number <span>Optional</span>
                        </label>

                        <div className={styles.phoneInput}>
                            <Phone size={16} />

                            <input
                                id="phoneNumber"
                                type="tel"
                                inputMode="numeric"
                                maxLength={10}
                                placeholder="10-digit mobile number"
                                value={phoneNumber}
                                onChange={(event) =>
                                    setPhoneNumber(
                                        event.target.value
                                            .replace(/\D/g, "")
                                            .slice(0, 10)
                                    )
                                }
                                disabled={submitting}
                            />
                        </div>

                        <p className={styles.optionalNote}>
                            Leave both fields empty for a walk-in customer.
                        </p>
                    </div>

                    {/* ================================= */}
                    {/* ORDER ITEMS */}
                    {/* ================================= */}

                    <div className={styles.cartItemsSection}>
                        <h3>
                            <Receipt size={16} />
                            Order Items
                        </h3>

                        {cart.length === 0 ? (
                            <div className={styles.emptyCart}>
                                <ShoppingBag size={35} />

                                <strong>Your order is empty</strong>

                                <span>
                                    Add products from the menu.
                                </span>
                            </div>
                        ) : (
                            <div className={styles.cartItems}>
                                {cart.map((item) => (
                                    <div
                                        className={styles.cartItem}
                                        key={item.productId}
                                    >

                                        <div className={styles.cartItemImage}>
                                            {item.image ? (
                                                <img
                                                    src={item.image}
                                                    alt={item.productName}
                                                />
                                            ) : (
                                                <Coffee size={20} />
                                            )}
                                        </div>

                                        <div className={styles.cartItemInfo}>
                                            <strong>
                                                {item.productName}
                                            </strong>

                                            <span>
                                                {formatCurrency(item.sellingPrice)}
                                            </span>

                                            <div className={styles.quantityControls}>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        updateQuantity(
                                                            item.productId,
                                                            -1
                                                        )
                                                    }
                                                    disabled={submitting}
                                                >
                                                    <Minus size={13} />
                                                </button>

                                                <span>
                                                    {item.quantity}
                                                </span>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        updateQuantity(
                                                            item.productId,
                                                            1
                                                        )
                                                    }
                                                    disabled={submitting}
                                                >
                                                    <Plus size={13} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className={styles.cartItemRight}>
                                            <strong>
                                                {formatCurrency(
                                                    item.sellingPrice * item.quantity
                                                )}
                                            </strong>

                                            <button
                                                type="button"
                                                className={styles.removeButton}
                                                onClick={() =>
                                                    removeFromCart(
                                                        item.productId
                                                    )
                                                }
                                                title="Remove item"
                                                disabled={submitting}
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ================================= */}
                    {/* TOTALS */}
                    {/* ================================= */}

                    <div className={styles.cartTotals}>
                        <div>
                            <span>Total Quantity</span>

                            <strong>
                                {totalQuantity}
                            </strong>
                        </div>

                        <div className={styles.totalAmount}>
                            <span>Order Total</span>

                            <strong>
                                {formatCurrency(totalAmount)}
                            </strong>
                        </div>

                        <p>
                            Final prices and preparing costs are calculated by the server.
                        </p>
                    </div>

                    {/* ================================= */}
                    {/* SUBMIT */}
                    {/* ================================= */}

                    <button
                        type="submit"
                        className={styles.submitButton}
                        disabled={
                            submitting ||
                            cart.length === 0 ||
                            loading
                        }
                    >
                        {submitting ? (
                            <>
                                <LoaderCircle
                                    size={18}
                                    className={styles.spinning}
                                />

                                Creating Order...
                            </>
                        ) : (
                            <>
                                <CheckCircle size={18} />

                                Create Counter Order
                            </>
                        )}
                    </button>

                    {/* PAYMENT NOTE */}

                    <p className={styles.paymentNote}>
                        <CreditCard size={14} />

                        New counter orders are created with payment status UNPAID.
                        Record payment separately after receiving payment.
                    </p>

                </aside>
            </form>
        </div>
    );
};

export default CreateOrder;
