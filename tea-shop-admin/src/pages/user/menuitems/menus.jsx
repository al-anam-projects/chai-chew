
import { useEffect, useMemo, useState } from "react";

import {
    ArrowLeft,
    ChevronRight,
    Clock,
    Leaf,
    Utensils,
    Coffee,
    Search,
    LoaderCircle,
    ImageOff,
    X,
    BookOpen,
    Sparkles,
} from "lucide-react";

import categoryService from "../../../services/admin/categoryService";
import productService from "../../../services/admin/productService";

import styles from "./menus.module.css";

// =========================================
// RESPONSE HELPERS
// =========================================

const extractItems = (response) => {
    if (Array.isArray(response)) return response;

    if (!response || typeof response !== "object") return [];

    const possibleArrays = [
        response.content,
        response.items,
        response.products,
        response.categories,
        response.results,
        response.data,
        response.data?.content,
        response.data?.items,
        response.data?.products,
        response.data?.categories,
        response.data?.data,
        response.data?.data?.content,
        response.data?.data?.items,
    ];

    return possibleArrays.find(Array.isArray) || [];
};

const getValue = (object, keys, fallback = "") => {
    for (const key of keys) {
        const value = object?.[key];

        if (value !== undefined && value !== null && value !== "") {
            return value;
        }
    }

    return fallback;
};

const getCategoryId = (category) =>
    getValue(category, ["id", "categoryId", "category_id"]);

const getProductId = (product) =>
    getValue(product, ["id", "productId", "product_id"]);

const getCategoryName = (category) =>
    getValue(category, ["categoryName", "name", "category_name"], "Category");

const getProductName = (product) =>
    getValue(product, ["productName", "name", "product_name"], "Product");

const getCategoryDescription = (category) =>
    getValue(category, ["description", "categoryDescription"], "");

const getProductDescription = (product) =>
    getValue(
        product,
        ["description", "productDescription", "shortDescription"],
        ""
    );

const getProductPrice = (product) =>
    product?.finalPrice ?? product?.sellingCost ?? null;

const getCategoryImage = (category) =>
    getValue(category, [
        "imageUrl",
        "categoryImageUrl",
        "categoryImage",
        "image",
        "photoUrl",
    ]);

const getProductImages = (product) => {
    const images = [
        getValue(product, [
            "mainImageUrl",
            "mainImage",
            "imageUrl",
            "image",
            "photoUrl",
        ]),
        getValue(product, [
            "secondImageUrl",
            "secondImage",
            "imageUrl2",
        ]),
        getValue(product, [
            "thirdImageUrl",
            "thirdImage",
            "imageUrl3",
        ]),
    ];

    return [...new Set(images.filter(Boolean))];
};

const formatPrice = (price) => {
    if (price === null || price === undefined || price === "") {
        return "Price unavailable";
    }

    const number = Number(price);

    if (Number.isNaN(number)) return `₹${price}`;

    return `₹${number.toLocaleString("en-IN", {
        maximumFractionDigits: 2,
    })}`;
};

const formatPreparationTime = (value) => {
    if (value === null || value === undefined || value === "") return "";

    const number = Number(value);

    if (!Number.isNaN(number)) {
        return `${number} minutes`;
    }

    return String(value);
};

// =========================================
// COMPONENT
// =========================================

const Menu = () => {
    const [categories, setCategories] = useState([]);
    const [categoryProducts, setCategoryProducts] = useState([]);

    const [selectedCategory, setSelectedCategory] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState(null);

    const [loadingCategories, setLoadingCategories] = useState(true);
    const [loadingProducts, setLoadingProducts] = useState(false);

    const [categorySearch, setCategorySearch] = useState("");
    const [productSearch, setProductSearch] = useState("");

    const [error, setError] = useState("");

    // =========================================
    // LOAD CATEGORIES
    // =========================================

    const loadCategories = async () => {
        try {
            setLoadingCategories(true);
            setError("");

            const response = await categoryService.getPublicCategories();

            const categoryList = extractItems(response);

            setCategories(
                categoryList
                    .filter((category) => category.active !== false)
                    .sort(
                        (a, b) =>
                            Number(a.displayOrder || 0) -
                            Number(b.displayOrder || 0)
                    )
            );
        } catch (err) {
            console.error("Menu categories error:", err);
            setError("Unable to load menu categories. Please try again.");
        } finally {
            setLoadingCategories(false);
        }
    };

    useEffect(() => {
        loadCategories();
    }, []);

    // =========================================
    // LOAD PRODUCTS
    // =========================================

    const openCategory = async (category) => {
        setSelectedCategory(category);
        setSelectedProduct(null);
        setProductSearch("");
        setCategoryProducts([]);
        setError("");

        try {
            setLoadingProducts(true);

            const categoryId = getCategoryId(category);

            const response =
                await productService.getCustomerProductsByCategory(
                    categoryId,
                    0,
                    100
                );

            const products = extractItems(response);

            setCategoryProducts(
                products
                    .filter(
                        (product) =>
                            product.active !== false &&
                            product.available !== false
                    )
                    .sort(
                        (a, b) =>
                            Number(a.displayOrder || 0) -
                            Number(b.displayOrder || 0)
                    )
            );
        } catch (err) {
            console.error("Menu products error:", err);
            setError("Unable to load products for this category.");
        } finally {
            setLoadingProducts(false);
        }
    };

    // =========================================
    // NAVIGATION
    // =========================================

    const goBackToCategories = () => {
        setSelectedCategory(null);
        setSelectedProduct(null);
        setCategoryProducts([]);
        setProductSearch("");
        setError("");
    };

    const goBackToProducts = () => {
        setSelectedProduct(null);
    };

    // =========================================
    // CATEGORY SEARCH
    // =========================================

    const filteredCategories = useMemo(() => {
        const keyword = categorySearch.trim().toLowerCase();

        if (!keyword) return categories;

        return categories.filter((category) => {
            const name = String(getCategoryName(category)).toLowerCase();
            const description = String(
                getCategoryDescription(category)
            ).toLowerCase();

            return name.includes(keyword) || description.includes(keyword);
        });
    }, [categories, categorySearch]);

    // =========================================
    // PRODUCT SEARCH
    // =========================================

    const filteredProducts = useMemo(() => {
        const keyword = productSearch.trim().toLowerCase();

        if (!keyword) return categoryProducts;

        return categoryProducts.filter((product) => {
            const name = String(getProductName(product)).toLowerCase();
            const description = String(
                getProductDescription(product)
            ).toLowerCase();

            return name.includes(keyword) || description.includes(keyword);
        });
    }, [categoryProducts, productSearch]);

    // =========================================
    // PRODUCT DETAIL HELPERS
    // =========================================

    const getDetail = (product, keys) =>
        getValue(product, keys, "");

    const renderDetail = (label, value, icon) => {
        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {
            return null;
        }

        return (
            <div className={styles.detailItem} key={label}>
                <div className={styles.detailIcon}>
                    {icon}
                </div>

                <div className={styles.detailText}>
                    <span className={styles.detailLabel}>
                        {label}
                    </span>

                    <p className={styles.detailValue}>
                        {Array.isArray(value)
                            ? value.join(", ")
                            : String(value)}
                    </p>
                </div>
            </div>
        );
    };

    // =========================================
    // LOADING
    // =========================================

    if (loadingCategories) {
        return (
            <main className={styles.page}>
                <div className={styles.container}>
                    <div className={styles.loading}>
                        <LoaderCircle className={styles.spinner} size={27} />
                        <p>Preparing our menu...</p>
                    </div>
                </div>
            </main>
        );
    }

    // =========================================
    // PRODUCT DETAIL VIEW
    // =========================================

    if (selectedProduct) {
        const product = selectedProduct;
        const images = getProductImages(product);

        const ingredients = getDetail(product, [
            "ingredients",
            "ingredientList",
        ]);

        const taste = getDetail(product, [
            "tasteProfile",
            "taste",
            "flavour",
            "flavor",
        ]);

        const servingSize = getDetail(product, [
            "servingSize",
            "serving_size",
        ]);

        const preparationTime = getDetail(product, [
            "preparationTimeMinutes",
            "preparationTime",
            "prepTime",
            "preparation_time",
        ]);

        const dietaryInfo = getDetail(product, [
            "dietaryInformation",
            "dietaryInfo",
            "dietary",
            "dietType",
        ]);

        const preparationMethod = getDetail(product, [
            "preparationMethod",
            "preparation",
            "preparationDescription",
        ]);

        const fullDescription = getDetail(product, [
            "description",
            "productDescription",
            "longDescription",
        ]);

        return (
            <main className={styles.page}>
                <div className={styles.container}>

                    <header className={styles.compactHeader}>
                        <div className={styles.brandMark}>
                            <Coffee size={17} />
                        </div>

                        <div className={styles.brandInfo}>
                            <span className={styles.brandName}>
                                CHAI CHEW TEA
                            </span>
                            <p>Discover our menu</p>
                        </div>
                    </header>

                    <button
                        type="button"
                        className={styles.backButton}
                        onClick={goBackToProducts}
                    >
                        <ArrowLeft size={15} />
                        Back to {getCategoryName(selectedCategory)}
                    </button>

                    <div className={styles.productDetail}>

                        <div className={styles.detailGallery}>
                            {images.length > 0 ? (
                                images.map((image, index) => (
                                    <div
                                        className={styles.detailImage}
                                        key={`${image}-${index}`}
                                    >
                                        <img
                                            src={image}
                                            alt={`${getProductName(product)} ${index + 1}`}
                                            loading={index === 0 ? "eager" : "lazy"}
                                        />
                                    </div>
                                ))
                            ) : (
                                <div className={styles.noImageLarge}>
                                    <ImageOff size={30} />
                                    <span>Image not available</span>
                                </div>
                            )}
                        </div>

                        <div className={styles.productInformation}>
                            <span className={styles.eyebrow}>
                                {getCategoryName(selectedCategory)}
                            </span>

                            <h1>{getProductName(product)}</h1>

                            <div className={styles.detailPrice}>
                                {formatPrice(getProductPrice(product))}
                            </div>

                            {fullDescription && (
                                <p className={styles.fullDescription}>
                                    {fullDescription}
                                </p>
                            )}

                            <div className={styles.detailDivider} />

                            <div className={styles.detailsHeading}>
                                <span>ABOUT THIS ITEM</span>
                                <h2>Product Details</h2>
                            </div>

                            <div className={styles.detailsGrid}>
                                {renderDetail(
                                    "Ingredients",
                                    ingredients,
                                    <Leaf size={16} />
                                )}

                                {renderDetail(
                                    "Taste Profile",
                                    taste,
                                    <Coffee size={16} />
                                )}

                                {renderDetail(
                                    "Serving Size",
                                    servingSize,
                                    <Utensils size={16} />
                                )}

                                {renderDetail(
                                    "Preparation Time",
                                    formatPreparationTime(preparationTime),
                                    <Clock size={16} />
                                )}

                                {renderDetail(
                                    "Dietary Information",
                                    dietaryInfo,
                                    <Leaf size={16} />
                                )}

                                {renderDetail(
                                    "Preparation Method",
                                    preparationMethod,
                                    <Coffee size={16} />
                                )}
                            </div>

                            {!ingredients &&
                                !taste &&
                                !servingSize &&
                                !preparationTime &&
                                !dietaryInfo &&
                                !preparationMethod && (
                                    <p className={styles.noExtraDetails}>
                                        More product information will be
                                        available soon.
                                    </p>
                                )}
                        </div>
                    </div>

                    <footer className={styles.footer}>
                        <strong>CHAI CHEW TEA</strong>
                        <p>Good food. Good mood. Good moments.</p>
                    </footer>
                </div>
            </main>
        );
    }

    // =========================================
    // CATEGORY PRODUCTS VIEW
    // =========================================

    if (selectedCategory) {
        return (
            <main className={styles.page}>
                <div className={styles.container}>

                    <header className={styles.compactHeader}>
                        <div className={styles.brandMark}>
                            <Coffee size={17} />
                        </div>

                        <div className={styles.brandInfo}>
                            <span className={styles.brandName}>
                                CHAI CHEW TEA
                            </span>
                            <p>Discover our menu</p>
                        </div>
                    </header>

                    <button
                        type="button"
                        className={styles.backButton}
                        onClick={goBackToCategories}
                    >
                        <ArrowLeft size={15} />
                        All Categories
                    </button>

                    <section className={styles.categoryTitle}>
                        <span className={styles.eyebrow}>
                            EXPLORE CATEGORY
                        </span>

                        <h1>{getCategoryName(selectedCategory)}</h1>

                        {getCategoryDescription(selectedCategory) && (
                            <p>{getCategoryDescription(selectedCategory)}</p>
                        )}
                    </section>

                    <div className={styles.productToolbar}>
                        <div className={styles.toolbarHeading}>
                            <h2>Our Selection</h2>
                            <span>
                                {categoryProducts.length} items
                            </span>
                        </div>

                        <label className={styles.searchBox}>
                            <Search size={14} />

                            <input
                                type="search"
                                placeholder="Find an item..."
                                value={productSearch}
                                onChange={(event) =>
                                    setProductSearch(event.target.value)
                                }
                            />

                            {productSearch && (
                                <button
                                    type="button"
                                    onClick={() => setProductSearch("")}
                                    aria-label="Clear search"
                                >
                                    <X size={13} />
                                </button>
                            )}
                        </label>
                    </div>

                    {error && (
                        <div className={styles.errorMessage}>
                            {error}
                            <button
                                type="button"
                                onClick={() => openCategory(selectedCategory)}
                            >
                                Retry
                            </button>
                        </div>
                    )}

                    {loadingProducts ? (
                        <div className={styles.loading}>
                            <LoaderCircle className={styles.spinner} size={26} />
                            <p>Loading products...</p>
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className={styles.emptyState}>
                            <Coffee size={29} />
                            <h3>No products found</h3>
                            <p>
                                There are currently no products to display
                                in this category.
                            </p>
                        </div>
                    ) : (
                        <div className={styles.productGrid}>
                            {filteredProducts.map((product, index) => {
                                const images = getProductImages(product);

                                return (
                                    <article
                                        className={styles.productCard}
                                        key={getProductId(product) || index}
                                    >
                                        <div className={styles.productImage}>
                                            {images[0] ? (
                                                <img
                                                    src={images[0]}
                                                    alt={getProductName(product)}
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <div className={styles.noImage}>
                                                    <ImageOff size={20} />
                                                </div>
                                            )}
                                        </div>

                                        <div className={styles.productCardBody}>
                                            <h3>{getProductName(product)}</h3>

                                            <p>
                                                {getProductDescription(product) ||
                                                    "Discover this item from our menu."}
                                            </p>

                                            <div className={styles.productCardFooter}>
                                                <strong className={styles.price}>
                                                    {formatPrice(
                                                        getProductPrice(product)
                                                    )}
                                                </strong>

                                                <button
                                                    type="button"
                                                    className={styles.viewDetailsButton}
                                                    onClick={() =>
                                                        setSelectedProduct(product)
                                                    }
                                                >
                                                    View details
                                                    <ChevronRight size={13} />
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}

                    <footer className={styles.footer}>
                        <strong>CHAI CHEW TEA</strong>
                        <p>Good food. Good mood. Good moments.</p>
                    </footer>
                </div>
            </main>
        );
    }

    // =========================================
    // MAIN CATEGORY VIEW
    // =========================================

    return (
        <main className={styles.page}>
            <div className={styles.container}>

                <header className={styles.compactHeader}>
                    <div className={styles.brandMark}>
                        <Coffee size={17} />
                    </div>

                    <div className={styles.brandInfo}>
                        <span className={styles.brandName}>
                            CHAI CHEW TEA
                        </span>
                        <p>Good food. Good mood.</p>
                    </div>

                    <div className={styles.headerTag}>
                        <BookOpen size={12} />
                        MENU
                    </div>
                </header>

                <section className={styles.intro}>
                    <div>
                        <span className={styles.eyebrow}>
                            FRESHLY MADE FOR YOU
                        </span>

                        <h1>Explore Our Menu</h1>

                        <p>
                            Find something delicious for every moment.
                        </p>
                    </div>

                    <div className={styles.introIcon}>
                        <Sparkles size={18} />
                    </div>
                </section>

                <label className={styles.mainSearch}>
                    <Search size={15} />

                    <input
                        type="search"
                        placeholder="Search categories..."
                        value={categorySearch}
                        onChange={(event) =>
                            setCategorySearch(event.target.value)
                        }
                    />

                    {categorySearch && (
                        <button
                            type="button"
                            onClick={() => setCategorySearch("")}
                            aria-label="Clear search"
                        >
                            <X size={14} />
                        </button>
                    )}
                </label>

                <div className={styles.categorySectionHeader}>
                    <div>
                        <span className={styles.sectionEyebrow}>
                            WHAT ARE YOU CRAVING?
                        </span>
                        <h2>Our Categories</h2>
                    </div>

                    <span className={styles.categoryCount}>
                        {filteredCategories.length} categories
                    </span>
                </div>

                {error && (
                    <div className={styles.errorMessage}>
                        {error}
                        <button
                            type="button"
                            onClick={loadCategories}
                        >
                            Retry
                        </button>
                    </div>
                )}

                {filteredCategories.length === 0 ? (
                    <div className={styles.emptyState}>
                        <Coffee size={29} />
                        <h3>No categories found</h3>
                        <p>
                            Try another search to find menu categories.
                        </p>
                    </div>
                ) : (
                    <div className={styles.categoryList}>
                        {filteredCategories.map((category, index) => {
                            const image = getCategoryImage(category);

                            return (
                                <button
                                    type="button"
                                    className={styles.categoryCard}
                                    key={getCategoryId(category) || index}
                                    onClick={() => openCategory(category)}
                                >
                                    <div className={styles.categoryImage}>
                                        {image ? (
                                            <img
                                                src={image}
                                                alt={getCategoryName(category)}
                                                loading="lazy"
                                            />
                                        ) : (
                                            <div className={styles.noImage}>
                                                <Coffee size={20} />
                                            </div>
                                        )}
                                    </div>

                                    <div className={styles.categoryCardBody}>
                                        <div className={styles.categoryCardTop}>
                                            <span className={styles.categoryNumber}>
                                                {String(index + 1).padStart(2, "0")}
                                            </span>

                                            <span className={styles.exploreText}>
                                                EXPLORE
                                            </span>
                                        </div>

                                        <h3>{getCategoryName(category)}</h3>

                                        <p>
                                            {getCategoryDescription(category) ||
                                                "Explore our delicious selection."}
                                        </p>
                                    </div>

                                    <span className={styles.exploreLink}>
                                        <span>Explore</span>
                                        <ChevronRight size={15} />
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                )}

                <footer className={styles.footer}>
                    <strong>CHAI CHEW TEA</strong>
                    <p>Good food. Good mood. Good moments.</p>
                </footer>
            </div>
        </main>
    );
};

export default Menu;
