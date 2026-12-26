import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Search,
    Coffee,
    ShoppingBag,
    Plus,
    Minus,
    Clock,
    Leaf,
    X,
    ArrowRight,
    Sparkles,
    Heart,
    LoaderCircle,
} from "lucide-react";

import categoryService from "../../../services/admin/categoryService";
import productService from "../../../services/admin/productService";

import styles from "./home.module.css";

const CART_KEY = "chaiChewCart";
const PAGE_SIZE = 5;

const getItems = (response) => {
    const data = response?.data ?? response;

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.content)) return data.content;
    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data?.products)) return data.products;
    if (Array.isArray(data?.categories)) return data.categories;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.data?.content)) return data.data.content;

    return [];
};

const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
};

const getCustomerName = () => {
    const token = localStorage.getItem("customerToken");
    const guest = sessionStorage.getItem("chaiChewGuest");

    if (!token || guest) return "Guest";

    return localStorage.getItem("customerName") || "Customer";
};

const getPrice = (product) => {
    const price = Number(product?.finalPrice ?? product?.sellingCost ?? 0);
    return Number.isFinite(price) ? price : 0;
};

const getCart = () => {
    try {
        const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
        return Array.isArray(cart) ? cart : [];
    } catch {
        return [];
    }
};

const Home = () => {
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState(getCart);

    const [search, setSearch] = useState("");
    const [selectedProduct, setSelectedProduct] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [toast, setToast] = useState("");

    const [customerName] = useState(getCustomerName);
    const [greeting] = useState(getGreeting);

    useEffect(() => {
        loadHomeData();
    }, []);

    useEffect(() => {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        window.dispatchEvent(new Event("chaiChewCartUpdated"));
    }, [cart]);

    useEffect(() => {
        if (!toast) return undefined;

        const timer = setTimeout(() => setToast(""), 2200);
        return () => clearTimeout(timer);
    }, [toast]);

    const loadHomeData = async () => {
        setLoading(true);
        setError("");

        try {
            const [categoryResponse, productResponse] = await Promise.all([
                categoryService.getPublicCategories(),
                productService.getCustomerProducts(0, PAGE_SIZE),
            ]);

            const categoryItems = getItems(categoryResponse);
            const productItems = getItems(productResponse);

            setCategories(
                categoryItems
                    .filter((category) => category?.active !== false)
                    .sort(
                        (a, b) =>
                            Number(a?.displayOrder ?? 999) -
                            Number(b?.displayOrder ?? 999)
                    )
            );

            setProducts(
                productItems
                    .filter(
                        (product) =>
                            product?.active !== false &&
                            product?.available !== false
                    )
                    .sort(
                        (a, b) =>
                            Number(a?.displayOrder ?? 999) -
                            Number(b?.displayOrder ?? 999)
                    )
                    .slice(0, PAGE_SIZE)
            );
        } catch (err) {
            console.error("Home page loading error:", err);
            setError("We couldn't load the menu right now. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const filteredProducts = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) return products;

        return products.filter((product) => {
            const name = product?.productName?.toLowerCase() || "";
            const description = product?.description?.toLowerCase() || "";
            const category = product?.categoryName?.toLowerCase() || "";

            return (
                name.includes(keyword) ||
                description.includes(keyword) ||
                category.includes(keyword)
            );
        });
    }, [products, search]);

    const getQuantity = (productId) => {
        const item = cart.find(
            (cartItem) => Number(cartItem.productId) === Number(productId)
        );

        return item?.quantity || 0;
    };

    const updateCart = (product, change) => {
        const productId = product.id;
        const currentQuantity = getQuantity(productId);
        const nextQuantity = currentQuantity + change;

        setCart((previousCart) => {
            const existing = previousCart.find(
                (item) => Number(item.productId) === Number(productId)
            );

            if (!existing && nextQuantity > 0) {
                return [
                    ...previousCart,
                    {
                        productId,
                        productName: product.productName,
                        mainImageUrl: product.mainImageUrl || "",
                        sellingPrice: getPrice(product),
                        quantity: 1,
                    },
                ];
            }

            if (existing && nextQuantity <= 0) {
                return previousCart.filter(
                    (item) => Number(item.productId) !== Number(productId)
                );
            }

            return previousCart.map((item) =>
                Number(item.productId) === Number(productId)
                    ? {
                          ...item,
                          sellingPrice: getPrice(product),
                          quantity: nextQuantity,
                      }
                    : item
            );
        });

        if (change > 0) {
            setToast(`${product.productName} added to your cart`);
        }
    };

    const cartCount = cart.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    );

    const cartTotal = cart.reduce(
        (total, item) =>
            total +
            Number(item.sellingPrice || 0) * Number(item.quantity || 0),
        0
    );

    const openCategory = (categoryId) => {
        navigate(`/customer/menu?category=${categoryId}`);
    };

    const openAllCategories = () => {
        navigate("/customer/menu");
    };

    const openCart = () => {
        navigate("/customer/cart");
    };

    const renderProductImage = (product) => {
        if (product?.mainImageUrl) {
            return (
                <img
                    src={product.mainImageUrl}
                    alt={product.productName}
                    loading="lazy"
                />
            );
        }

        return (
            <div className={styles.imageFallback}>
                <Coffee size={32} />
            </div>
        );
    };

    return (
        <div className={styles.homePage}>
            {/* WELCOME GREETING */}
            <section className={styles.welcomeCard}>
                <div className={styles.welcomeTopLine}>
                    <span className={styles.brandLabel}>
                        <Coffee size={15} />
                        CHAI CHEW · A LITTLE HAPPINESS
                    </span>

                    <span className={styles.freshBadge}>
                        <Sparkles size={12} />
                        Fresh vibes
                    </span>
                </div>

                <div className={styles.welcomeMain}>
                    <div className={styles.welcomeText}>
                        <p className={styles.greetingText}>
                            {greeting},
                        </p>

                        <h1>
                            {customerName}!{" "}
                            <span className={styles.greetingEmoji}>
                                {greeting === "Good Morning"
                                    ? "☀️"
                                    : greeting === "Good Afternoon"
                                      ? "🌤️"
                                      : "🌙"}
                            </span>
                        </h1>

                        <h2>Make today a beautiful one.</h2>

                        <p className={styles.welcomeDescription}>
                            Start your day with something fresh, something
                            delicious, and a little moment of happiness.
                        </p>
                    </div>

                    <div className={styles.coffeeIllustration}>
                        <div className={styles.coffeeGlow}></div>
                        <div className={styles.coffeeCup}>
                            <Coffee size={45} strokeWidth={1.5} />
                        </div>
                        <span className={styles.coffeeHeart}>♥</span>
                    </div>
                </div>

                <div className={styles.welcomeFooter}>
                    <span className={styles.footerLine}></span>
                    <span>FRESHLY MADE · SERVED WITH LOVE</span>
                    <span className={styles.footerLine}></span>
                </div>
            </section>

            {/* SEARCH */}
            <section className={styles.searchSection}>
                <div className={styles.sectionHeading}>
                    <div>
                        <span className={styles.eyebrow}>FIND YOUR FAVOURITE</span>
                        <h2>What are you craving?</h2>
                    </div>
                    <Coffee className={styles.headingIcon} size={23} />
                </div>

                <div className={styles.searchBox}>
                    <Search size={19} />
                    <input
                        type="text"
                        placeholder="Search tea, coffee, snacks..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />

                    {search && (
                        <button
                            type="button"
                            className={styles.clearSearch}
                            onClick={() => setSearch("")}
                            aria-label="Clear search"
                        >
                            <X size={17} />
                        </button>
                    )}
                </div>
            </section>

            {/* CATEGORIES */}
            <section className={styles.categorySection}>
                <div className={styles.sectionHeading}>
                    <div>
                        <span className={styles.eyebrow}>EXPLORE OUR MENU</span>
                        <h2>Something for every mood</h2>
                    </div>

                    <button
                        type="button"
                        className={styles.textAction}
                        onClick={openAllCategories}
                    >
                        All Categories <ArrowRight size={15} />
                    </button>
                </div>

                {categories.length > 0 ? (
                    <div className={styles.categoryGrid}>
                        {categories.map((category) => (
                            <button
                                type="button"
                                className={styles.categoryCard}
                                key={category.id}
                                onClick={() => openCategory(category.id)}
                            >
                                <div className={styles.categoryImage}>
                                    {category.imageUrl ||
                                    category.mainImageUrl ? (
                                        <img
                                            src={
                                                category.imageUrl ||
                                                category.mainImageUrl
                                            }
                                            alt={category.categoryName}
                                            loading="lazy"
                                        />
                                    ) : (
                                        <Coffee size={29} />
                                    )}
                                </div>

                                <span>
                                    {category.categoryName ||
                                        category.name ||
                                        "Category"}
                                </span>
                            </button>
                        ))}
                    </div>
                ) : (
                    !loading && (
                        <div className={styles.emptyMessage}>
                            Categories will appear here soon.
                        </div>
                    )
                )}
            </section>

            {/* POPULAR PRODUCTS */}
            <section className={styles.productsSection}>
                <div className={styles.sectionHeading}>
                    <div>
                        <span className={styles.eyebrow}>MADE WITH LOVE</span>
                        <h2>Popular at Chai Chew</h2>
                        <p className={styles.sectionSubtitle}>
                            Little treats to make your day better.
                        </p>
                    </div>

                    <div className={styles.popularIcon}>
                        <Heart size={20} />
                    </div>
                </div>

                {loading ? (
                    <div className={styles.loadingState}>
                        <LoaderCircle className={styles.spinner} size={25} />
                        <span>Preparing something delicious...</span>
                    </div>
                ) : error ? (
                    <div className={styles.errorMessage}>
                        <p>{error}</p>
                        <button type="button" onClick={loadHomeData}>
                            Try Again
                        </button>
                    </div>
                ) : filteredProducts.length > 0 ? (
                    <div className={styles.productGrid}>
                        {filteredProducts.map((product) => {
                            const quantity = getQuantity(product.id);
                            const price = getPrice(product);
                            const originalPrice = Number(
                                product.sellingCost || 0
                            );

                            const hasDiscount =
                                product.discountActive === true &&
                                originalPrice > price;

                            return (
                                <article
                                    className={styles.productCard}
                                    key={product.id}
                                >
                                    <button
                                        type="button"
                                        className={styles.productImage}
                                        onClick={() =>
                                            setSelectedProduct(product)
                                        }
                                    >
                                        {renderProductImage(product)}

                                        {hasDiscount && (
                                            <span
                                                className={styles.discountBadge}
                                            >
                                                Special price
                                            </span>
                                        )}
                                    </button>

                                    <div className={styles.productInfo}>
                                        <button
                                            type="button"
                                            className={styles.productName}
                                            onClick={() =>
                                                setSelectedProduct(product)
                                            }
                                        >
                                            {product.productName}
                                        </button>

                                        {product.description && (
                                            <p
                                                className={
                                                    styles.productDescription
                                                }
                                            >
                                                {product.description}
                                            </p>
                                        )}

                                        <div
                                            className={
                                                styles.productBottom
                                            }
                                        >
                                            <div
                                                className={
                                                    styles.priceContainer
                                                }
                                            >
                                                <strong>
                                                    ₹{price.toFixed(0)}
                                                </strong>

                                                {hasDiscount && (
                                                    <del>
                                                        ₹
                                                        {originalPrice.toFixed(
                                                            0
                                                        )}
                                                    </del>
                                                )}
                                            </div>

                                            {quantity === 0 ? (
                                                <button
                                                    type="button"
                                                    className={styles.addButton}
                                                    onClick={() =>
                                                        updateCart(product, 1)
                                                    }
                                                >
                                                    <Plus size={15} />
                                                    Add
                                                </button>
                                            ) : (
                                                <div
                                                    className={
                                                        styles.quantityControl
                                                    }
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            updateCart(
                                                                product,
                                                                -1
                                                            )
                                                        }
                                                        aria-label="Decrease quantity"
                                                    >
                                                        <Minus size={14} />
                                                    </button>

                                                    <span>{quantity}</span>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            updateCart(
                                                                product,
                                                                1
                                                            )
                                                        }
                                                        aria-label="Increase quantity"
                                                    >
                                                        <Plus size={14} />
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <div className={styles.emptyMessage}>
                        {search
                            ? "No matching products found. Try another search."
                            : "Our delicious items will be here soon."}
                    </div>
                )}
            </section>

            {/* PRODUCT DETAILS MODAL */}
            {selectedProduct && (
                <div
                    className={styles.modalOverlay}
                    onClick={() => setSelectedProduct(null)}
                >
                    <div
                        className={styles.productModal}
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            type="button"
                            className={styles.modalClose}
                            onClick={() => setSelectedProduct(null)}
                            aria-label="Close product details"
                        >
                            <X size={20} />
                        </button>

                        <div className={styles.modalImage}>
                            {renderProductImage(selectedProduct)}
                        </div>

                        <div className={styles.modalContent}>
                            <span className={styles.modalEyebrow}>
                                CHAI CHEW FAVOURITE
                            </span>

                            <h2>{selectedProduct.productName}</h2>

                            <p className={styles.modalDescription}>
                                {selectedProduct.description ||
                                    "Freshly made and served with love."}
                            </p>

                            <div className={styles.modalPrice}>
                                ₹{getPrice(selectedProduct).toFixed(0)}
                            </div>

                            <div className={styles.productDetailsList}>
                                {selectedProduct.servingSize && (
                                    <div>
                                        <Coffee size={16} />
                                        <span>
                                            {selectedProduct.servingSize}
                                        </span>
                                    </div>
                                )}

                                {selectedProduct.preparationTimeMinutes && (
                                    <div>
                                        <Clock size={16} />
                                        <span>
                                            {
                                                selectedProduct.preparationTimeMinutes
                                            }{" "}
                                            min preparation
                                        </span>
                                    </div>
                                )}

                                {selectedProduct.tasteProfile && (
                                    <div>
                                        <Heart size={16} />
                                        <span>
                                            {selectedProduct.tasteProfile}
                                        </span>
                                    </div>
                                )}

                                {selectedProduct.dietaryInformation && (
                                    <div>
                                        <Leaf size={16} />
                                        <span>
                                            {
                                                selectedProduct.dietaryInformation
                                            }
                                        </span>
                                    </div>
                                )}
                            </div>

                            {selectedProduct.ingredients && (
                                <div className={styles.ingredients}>
                                    <h3>Ingredients</h3>
                                    <p>{selectedProduct.ingredients}</p>
                                </div>
                            )}

                            <button
                                type="button"
                                className={styles.modalAddButton}
                                onClick={() => {
                                    updateCart(selectedProduct, 1);
                                    setSelectedProduct(null);
                                }}
                            >
                                <ShoppingBag size={18} />
                                Add to Cart · ₹
                                {getPrice(selectedProduct).toFixed(0)}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* FLOATING CART SUMMARY */}
            {cartCount > 0 && (
                <div className={styles.cartBar}>
                    <div className={styles.cartBarInfo}>
                        <div className={styles.cartIcon}>
                            <ShoppingBag size={20} />
                            <span>{cartCount}</span>
                        </div>

                        <div>
                            <strong>
                                {cartCount} {cartCount === 1 ? "item" : "items"}
                            </strong>
                            <span>₹{cartTotal.toFixed(0)}</span>
                        </div>
                    </div>

                    <button
                        type="button"
                        className={styles.viewCartButton}
                        onClick={openCart}
                    >
                        View Cart <ArrowRight size={17} />
                    </button>
                </div>
            )}

            {/* TOAST */}
            {toast && (
                <div className={styles.toast}>
                    <span>✓</span>
                    {toast}
                </div>
            )}
        </div>
    );
};

export default Home;