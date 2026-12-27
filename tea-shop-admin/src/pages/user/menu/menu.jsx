
import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

import {
    Search,
    X,
    Plus,
    Minus,
    ShoppingCart,
    SlidersHorizontal,
    Coffee,
    Clock,
    Leaf,
    RefreshCw,
    Grid2X2,
    BookOpen,
} from "lucide-react";

import categoryService from "../../../services/admin/categoryService";
import productService from "../../../services/admin/productService";

import styles from "./menu.module.css";

const PAGE_SIZE = 100;
const CART_KEY = "chaiChewCart";

const extractItems = (response) => {
    const data = response?.data ?? response;

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.content)) return data.content;
    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data?.products)) return data.products;
    if (Array.isArray(data?.categories)) return data.categories;

    return [];
};

const getProductPrice = (product) => {
    return Number(product?.finalPrice ?? product?.sellingCost ?? 0);
};

const getProductImage = (product) => {
    return (
        product?.mainImageUrl ||
        product?.secondImageUrl ||
        product?.thirdImageUrl ||
        ""
    );
};

const Menu = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const selectedCategory = searchParams.get("category") || "all";

    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);

    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [cart, setCart] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem(CART_KEY)) || [];
        } catch {
            return [];
        }
    });

    const [selectedProduct, setSelectedProduct] = useState(null);
    const [toast, setToast] = useState("");

    useEffect(() => {
        loadMenu();
    }, []);

    useEffect(() => {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        window.dispatchEvent(new Event("chaiChewCartUpdated"));
    }, [cart]);

    useEffect(() => {
        if (!toast) return;

        const timer = setTimeout(() => {
            setToast("");
        }, 2200);

        return () => clearTimeout(timer);
    }, [toast]);

    const loadMenu = async () => {
        try {
            setLoading(true);
            setError("");

            const [categoryResponse, productResponse] =
                await Promise.all([
                    categoryService.getPublicCategories(),
                    productService.getCustomerProducts(0, PAGE_SIZE),
                ]);

            const categoryItems = extractItems(categoryResponse);
            const productItems = extractItems(productResponse);

            setCategories(
                categoryItems
                    .filter((category) => category.active !== false)
                    .sort(
                        (a, b) =>
                            (a.displayOrder ?? 0) -
                            (b.displayOrder ?? 0)
                    )
            );

            setProducts(
                productItems
                    .filter(
                        (product) =>
                            product.active !== false &&
                            product.available !== false
                    )
                    .sort(
                        (a, b) =>
                            (a.displayOrder ?? 0) -
                            (b.displayOrder ?? 0)
                    )
            );
        } catch (err) {
            console.error("Menu loading error:", err);
            setError("Unable to load the menu. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleCategorySelect = (categoryId) => {
        if (categoryId === "all") {
            setSearchParams({});
        } else {
            setSearchParams({
                category: String(categoryId),
            });
        }
    };

    const clearFilters = () => {
        setSearch("");
        setSearchParams({});
    };

    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const categoryId =
                product.categoryId ??
                product.category?.id;

            const matchesCategory =
                selectedCategory === "all" ||
                String(categoryId) === String(selectedCategory);

            const searchText = search.toLowerCase().trim();

            const matchesSearch =
                !searchText ||
                product.productName?.toLowerCase().includes(searchText) ||
                product.description?.toLowerCase().includes(searchText) ||
                product.categoryName?.toLowerCase().includes(searchText);

            return matchesCategory && matchesSearch;
        });
    }, [products, selectedCategory, search]);

    const selectedCategoryName =
        categories.find(
            (category) =>
                String(category.id) === String(selectedCategory)
        )?.categoryName || "All Items";

    const getCartQuantity = (productId) => {
        return (
            cart.find(
                (item) => Number(item.productId) === Number(productId)
            )?.quantity || 0
        );
    };

    const addToCart = (product) => {
        const price = getProductPrice(product);

        setCart((previousCart) => {
            const existing = previousCart.find(
                (item) =>
                    Number(item.productId) === Number(product.id)
            );

            if (existing) {
                return previousCart.map((item) =>
                    Number(item.productId) === Number(product.id)
                        ? {
                              ...item,
                              quantity: item.quantity + 1,
                          }
                        : item
                );
            }

            return [
                ...previousCart,
                {
                    productId: product.id,
                    productName: product.productName,
                    mainImageUrl: getProductImage(product),
                    sellingPrice: price,
                    quantity: 1,
                },
            ];
        });

        setToast(`${product.productName} added to cart`);
    };

    const decreaseQuantity = (productId) => {
        setCart((previousCart) =>
            previousCart
                .map((item) =>
                    Number(item.productId) === Number(productId)
                        ? {
                              ...item,
                              quantity: item.quantity - 1,
                          }
                        : item
                )
                .filter((item) => item.quantity > 0)
        );
    };

    const increaseQuantity = (productId) => {
        setCart((previousCart) =>
            previousCart.map((item) =>
                Number(item.productId) === Number(productId)
                    ? {
                          ...item,
                          quantity: item.quantity + 1,
                      }
                    : item
            )
        );
    };

    const cartCount = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const cartTotal = cart.reduce(
        (total, item) =>
            total + item.sellingPrice * item.quantity,
        0
    );

    const renderProduct = (product) => {
        const quantity = getCartQuantity(product.id);
        const price = getProductPrice(product);
        const image = getProductImage(product);

        const hasDiscount =
            product.discountActive === true &&
            Number(product.sellingCost) > price;

        return (
            <div className={styles.productCard} key={product.id}>
                <div
                    className={styles.productImage}
                    onClick={() => setSelectedProduct(product)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                        if (event.key === "Enter") {
                            setSelectedProduct(product);
                        }
                    }}
                >
                    {image ? (
                        <img
                            src={image}
                            alt={product.productName}
                        />
                    ) : (
                        <div className={styles.imagePlaceholder}>
                            <Coffee size={38} />
                        </div>
                    )}

                    {hasDiscount && (
                        <span className={styles.discountBadge}>
                            Special Price
                        </span>
                    )}
                </div>

                <div className={styles.productInfo}>
                    <h3 className={styles.productName}>
                        {product.productName}
                    </h3>

                    <p className={styles.productDescription}>
                        {product.description ||
                            "Freshly prepared with care."}
                    </p>

                    <div className={styles.productFooter}>
                        <div className={styles.price}>
                            ₹{price.toFixed(2)}
                        </div>

                        {quantity === 0 ? (
                            <button
                                className={styles.addButton}
                                onClick={() => addToCart(product)}
                            >
                                <Plus size={17} />
                                Add
                            </button>
                        ) : (
                            <div className={styles.quantityControl}>
                                <button
                                    onClick={() =>
                                        decreaseQuantity(product.id)
                                    }
                                    aria-label="Decrease quantity"
                                >
                                    <Minus size={15} />
                                </button>

                                <span>{quantity}</span>

                                <button
                                    onClick={() =>
                                        increaseQuantity(product.id)
                                    }
                                    aria-label="Increase quantity"
                                >
                                    <Plus size={15} />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className={styles.menuPage}>
            <div className={styles.menuHeader}>
                <div className={styles.headerTop}>
                    <div>
                        <span className={styles.eyebrow}>
                            <Coffee size={15} />
                            CHAI CHEW TEA
                        </span>

                        <h1>Our Menu</h1>

                        <p>
                            Find your favourite food and drinks.
                        </p>
                    </div>

                    <div className={styles.headerActions}>
                        {/* NEW: MENU BOOK BUTTON */}
                        <button
                            type="button"
                            className={styles.menuBookButton}
                            onClick={() => navigate("/menu")}
                        >
                            <BookOpen size={16} />
                            <span>Menu Book</span>
                        </button>

                        <button
                            className={styles.refreshButton}
                            onClick={loadMenu}
                            disabled={loading}
                            aria-label="Refresh menu"
                        >
                            <RefreshCw
                                size={19}
                                className={loading ? styles.spinning : ""}
                            />
                        </button>
                    </div>
                </div>

                <div className={styles.searchBox}>
                    <Search size={20} />

                    <input
                        type="text"
                        placeholder="Search food, drinks..."
                        value={search}
                        onChange={(event) =>
                            setSearch(event.target.value)
                        }
                    />

                    {search && (
                        <button
                            onClick={() => setSearch("")}
                            aria-label="Clear search"
                        >
                            <X size={18} />
                        </button>
                    )}
                </div>
            </div>

            <section className={styles.categorySection}>
                <div className={styles.sectionHeading}>
                    <div>
                        <span className={styles.sectionEyebrow}>
                            EXPLORE
                        </span>
                        <h2>Categories</h2>
                    </div>

                    <Grid2X2 size={21} />
                </div>

                <div className={styles.categoryList}>
                    <button
                        className={`${styles.categoryButton} ${
                            selectedCategory === "all"
                                ? styles.activeCategory
                                : ""
                        }`}
                        onClick={() => handleCategorySelect("all")}
                    >
                        <Coffee size={17} />
                        <span>All Items</span>
                    </button>

                    {categories.map((category) => (
                        <button
                            key={category.id}
                            className={`${styles.categoryButton} ${
                                String(selectedCategory) ===
                                String(category.id)
                                    ? styles.activeCategory
                                    : ""
                            }`}
                            onClick={() =>
                                handleCategorySelect(category.id)
                            }
                        >
                            <span>{category.categoryName}</span>
                        </button>
                    ))}
                </div>
            </section>

            <section className={styles.productsSection}>
                <div className={styles.sectionHeading}>
                    <div>
                        <span className={styles.sectionEyebrow}>
                            FRESHLY MADE
                        </span>

                        <h2>
                            {selectedCategory === "all"
                                ? "All Items"
                                : selectedCategoryName}
                        </h2>

                        <p>
                            {filteredProducts.length} items available
                        </p>
                    </div>

                    <SlidersHorizontal size={21} />
                </div>

                {loading ? (
                    <div className={styles.loadingState}>
                        <Coffee size={32} />
                        <p>Preparing your menu...</p>
                    </div>
                ) : error ? (
                    <div className={styles.errorState}>
                        <p>{error}</p>

                        <button onClick={loadMenu}>
                            Try Again
                        </button>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className={styles.emptyState}>
                        <Coffee size={42} />

                        <h3>No items found</h3>

                        <p>
                            Try another category or search.
                        </p>

                        <button onClick={clearFilters}>
                            Clear Filters
                        </button>
                    </div>
                ) : (
                    <div className={styles.menuGrid}>
                        {filteredProducts.map(renderProduct)}
                    </div>
                )}
            </section>

            {cartCount > 0 && (
                <div className={styles.cartBar}>
                    <div className={styles.cartSummary}>
                        <span>
                            <ShoppingCart size={18} />
                            {cartCount} items
                        </span>

                        <strong>
                            ₹{cartTotal.toFixed(2)}
                        </strong>
                    </div>

                    <button
                        className={styles.cartButton}
                        onClick={() => navigate("/customer/cart")}
                    >
                        View Cart
                        <ShoppingCart size={18} />
                    </button>
                </div>
            )}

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
                            className={styles.modalClose}
                            onClick={() => setSelectedProduct(null)}
                            aria-label="Close product details"
                        >
                            <X size={21} />
                        </button>

                        {getProductImage(selectedProduct) ? (
                            <img
                                className={styles.modalImage}
                                src={getProductImage(selectedProduct)}
                                alt={selectedProduct.productName}
                            />
                        ) : (
                            <div className={styles.modalImagePlaceholder}>
                                <Coffee size={55} />
                            </div>
                        )}

                        <div className={styles.modalContent}>
                            <h2>{selectedProduct.productName}</h2>

                            <p>
                                {selectedProduct.description ||
                                    "Freshly prepared with care."}
                            </p>

                            <h3>
                                ₹{getProductPrice(
                                    selectedProduct
                                ).toFixed(2)}
                            </h3>

                            {selectedProduct.ingredients && (
                                <div className={styles.detailItem}>
                                    <strong>Ingredients</strong>
                                    <p>{selectedProduct.ingredients}</p>
                                </div>
                            )}

                            {selectedProduct.tasteProfile && (
                                <div className={styles.detailItem}>
                                    <strong>Taste</strong>
                                    <p>{selectedProduct.tasteProfile}</p>
                                </div>
                            )}

                            {selectedProduct.servingSize && (
                                <div className={styles.detailItem}>
                                    <strong>Serving Size</strong>
                                    <p>{selectedProduct.servingSize}</p>
                                </div>
                            )}

                            {selectedProduct.preparationTimeMinutes && (
                                <div className={styles.detailItem}>
                                    <strong>
                                        <Clock size={15} />
                                        Preparation Time
                                    </strong>
                                    <p>
                                        {selectedProduct.preparationTimeMinutes} minutes
                                    </p>
                                </div>
                            )}

                            {selectedProduct.dietaryInformation && (
                                <div className={styles.detailItem}>
                                    <strong>
                                        <Leaf size={15} />
                                        Dietary Information
                                    </strong>
                                    <p>
                                        {selectedProduct.dietaryInformation}
                                    </p>
                                </div>
                            )}

                            <button
                                className={styles.modalAddButton}
                                onClick={() => {
                                    addToCart(selectedProduct);
                                    setSelectedProduct(null);
                                }}
                            >
                                <ShoppingCart size={18} />
                                Add to Cart
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {toast && (
                <div className={styles.toast}>
                    {toast}
                </div>
            )}
        </div>
    );
};

export default Menu;
