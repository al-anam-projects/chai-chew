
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
    getValue(category, ["name", "categoryName", "category_name"], "Category");

const getProductName = (product) =>
    getValue(product, ["name", "productName", "product_name"], "Product");

const getCategoryDescription = (category) =>
    getValue(category, ["description", "categoryDescription"], "");

const getProductDescription = (product) =>
    getValue(
        product,
        ["description", "productDescription", "shortDescription"],
        ""
    );

const getProductPrice = (product) =>
    getValue(
        product,
        ["sellingPrice", "selling_price", "price", "salePrice"],
        null
    );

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

const getProductCategoryId = (product) =>
    getValue(product, [
        "categoryId",
        "category_id",
    ]) || product?.category?.id || product?.category?.categoryId;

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

    const [searchTerm, setSearchTerm] = useState("");
    const [error, setError] = useState("");

    // =========================================
    // LOAD PUBLIC CATEGORIES
    // =========================================

    useEffect(() => {
        const loadCategories = async () => {
            try {
                setLoadingCategories(true);
                setError("");

                const response =
                    await categoryService.getPublicCategories();

                const categoryList = extractItems(response);

                setCategories(categoryList);
            } catch (err) {
                console.error("Menu categories error:", err);
                setError("Unable to load menu categories. Please try again.");
            } finally {
                setLoadingCategories(false);
            }
        };

        loadCategories();
    }, []);

    // =========================================
    // LOAD PRODUCTS FOR SELECTED CATEGORY
    // =========================================

    const openCategory = async (category) => {
        setSelectedCategory(category);
        setSelectedProduct(null);
        setSearchTerm("");
        setCategoryProducts([]);

        try {
            setLoadingProducts(true);
            setError("");

            const categoryId = getCategoryId(category);

            const response =
                await productService.getCustomerProductsByCategory(
                    categoryId,
                    0,
                    100
                );

            setCategoryProducts(extractItems(response));
        } catch (err) {
            console.error("Menu products error:", err);
            setError("Unable to load products for this category.");
        } finally {
            setLoadingProducts(false);
        }
    };

    // =========================================
    // BACK NAVIGATION
    // =========================================

    const goBackToCategories = () => {
        setSelectedCategory(null);
        setSelectedProduct(null);
        setCategoryProducts([]);
        setSearchTerm("");
        setError("");
    };

    const goBackToProducts = () => {
        setSelectedProduct(null);
    };

    // =========================================
    // FILTER PRODUCTS
    // =========================================

    const filteredProducts = useMemo(() => {
        const keyword = searchTerm.trim().toLowerCase();

        if (!keyword) return categoryProducts;

        return categoryProducts.filter((product) => {
            const name = getProductName(product).toLowerCase();
            const description = getProductDescription(product).toLowerCase();

            return (
                name.includes(keyword) ||
                description.includes(keyword)
            );
        });
    }, [categoryProducts, searchTerm]);

    // =========================================
    // PRODUCT DETAILS HELPERS
    // =========================================

    const getDetail = (product, keys) =>
        getValue(product, keys, "");

    const renderDetail = (label, value, icon = null) => {
        if (!value) return null;

        return (
            <div className={styles.detailItem}>
                {icon && (
                    <span className={styles.detailIcon}>
                        {icon}
                    </span>
                )}

                <div>
                    <span className={styles.detailLabel}>{label}</span>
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
    // LOADING SCREEN
    // =========================================

    if (loadingCategories) {
        return (
            <main className={styles.page}>
                <div className={styles.loading}>
                    <LoaderCircle className={styles.spinner} size={32} />
                    <p>Preparing our menu...</p>
                </div>
            </main>
        );
    }

    // =========================================
    // PRODUCT DETAILS VIEW
    // =========================================

    if (selectedProduct) {
        const product = selectedProduct;
        const images = getProductImages(product);

        const ingredients = getDetail(product, [
            "ingredients",
            "ingredientList",
        ]);

        const taste = getDetail(product, [
            "taste",
            "tasteProfile",
            "flavour",
            "flavor",
        ]);

        const servingSize = getDetail(product, [
            "servingSize",
            "serving_size",
        ]);

        const preparationTime = getDetail(product, [
            "preparationTime",
            "preparationTimeMinutes",
            "prepTime",
            "preparation_time",
        ]);

        const dietaryInfo = getDetail(product, [
            "dietaryInfo",
            "dietaryInformation",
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
                    <button
                        type="button"
                        className={styles.backButton}
                        onClick={goBackToProducts}
                    >
                        <ArrowLeft size={18} />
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
                                    <ImageOff size={36} />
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

                            <h2 className={styles.sectionHeading}>
                                Product Information
                            </h2>

                            <div className={styles.detailsGrid}>
                                {renderDetail(
                                    "Ingredients",
                                    ingredients,
                                    <Leaf size={19} />
                                )}

                                {renderDetail(
                                    "Taste Profile",
                                    taste,
                                    <Coffee size={19} />
                                )}

                                {renderDetail(
                                    "Serving Size",
                                    servingSize,
                                    <Utensils size={19} />
                                )}

                                {renderDetail(
                                    "Preparation Time",
                                    preparationTime,
                                    <Clock size={19} />
                                )}

                                {renderDetail(
                                    "Dietary Information",
                                    dietaryInfo,
                                    <Leaf size={19} />
                                )}

                                {renderDetail(
                                    "Preparation Method",
                                    preparationMethod,
                                    <Coffee size={19} />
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
                    <button
                        type="button"
                        className={styles.backButton}
                        onClick={goBackToCategories}
                    >
                        <ArrowLeft size={18} />
                        All Categories
                    </button>

                    <header className={styles.categoryHeader}>
                        <span className={styles.eyebrow}>EXPLORE OUR MENU</span>

                        <h1>{getCategoryName(selectedCategory)}</h1>

                        {getCategoryDescription(selectedCategory) && (
                            <p>
                                {getCategoryDescription(selectedCategory)}
                            </p>
                        )}
                    </header>

                    <div className={styles.productToolbar}>
                        <div>
                            <h2>Our Selection</h2>
                            <span>
                                {categoryProducts.length} products
                            </span>
                        </div>

                        <label className={styles.searchBox}>
                            <Search size={17} />

                            <input
                                type="search"
                                placeholder="Search products..."
                                value={searchTerm}
                                onChange={(event) =>
                                    setSearchTerm(event.target.value)
                                }
                            />
                        </label>
                    </div>

                    {error && (
                        <div className={styles.errorMessage}>
                            {error}
                        </div>
                    )}

                    {loadingProducts ? (
                        <div className={styles.loading}>
                            <LoaderCircle className={styles.spinner} size={30} />
                            <p>Loading products...</p>
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className={styles.emptyState}>
                            <Coffee size={36} />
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
                                    <button
                                        type="button"
                                        className={styles.productCard}
                                        key={getProductId(product) || index}
                                        onClick={() =>
                                            setSelectedProduct(product)
                                        }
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
                                                    <ImageOff size={28} />
                                                </div>
                                            )}
                                        </div>

                                        <div className={styles.productCardBody}>
                                            <div>
                                                <h3>
                                                    {getProductName(product)}
                                                </h3>

                                                <p>
                                                    {getProductDescription(product) ||
                                                        "Discover this item from our menu."}
                                                </p>
                                            </div>

                                            <div className={styles.productCardFooter}>
                                                <strong>
                                                    {formatPrice(
                                                        getProductPrice(product)
                                                    )}
                                                </strong>

                                                <span>
                                                    View details
                                                    <ChevronRight size={16} />
                                                </span>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>
        );
    }

    // =========================================
    // MAIN CATEGORY PAGE
    // =========================================

    return (
        <main className={styles.page}>
            <div className={styles.container}>
                <header className={styles.hero}>
                    <span className={styles.eyebrow}>
                        GOOD FOOD. GOOD MOOD.
                    </span>

                    <h1>CHAI CHEW TEA</h1>

                    <div className={styles.heroLine} />

                    <h2>Explore Our Menu</h2>

                    <p>
                        Discover your favourites, explore delicious choices,
                        and find something special for every moment.
                    </p>
                </header>

                <div className={styles.categorySectionHeader}>
                    <div>
                        <span className={styles.eyebrow}>FRESHLY MADE FOR YOU</span>
                        <h2>Our Categories</h2>
                    </div>

                    <span className={styles.categoryCount}>
                        {categories.length} Categories
                    </span>
                </div>

                {error && (
                    <div className={styles.errorMessage}>
                        {error}
                    </div>
                )}

                {categories.length === 0 ? (
                    <div className={styles.emptyState}>
                        <Coffee size={36} />
                        <h3>Menu coming soon</h3>
                        <p>Our menu categories will appear here.</p>
                    </div>
                ) : (
                    <div className={styles.categoryGrid}>
                        {categories.map((category, index) => {
                            const image = getValue(category, [
                                "imageUrl",
                                "categoryImageUrl",
                                "image",
                                "photoUrl",
                            ]);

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
                                                <Coffee size={32} />
                                            </div>
                                        )}

                                        <span className={styles.categoryNumber}>
                                            {String(index + 1).padStart(2, "0")}
                                        </span>
                                    </div>

                                    <div className={styles.categoryCardBody}>
                                        <div>
                                            <h3>
                                                {getCategoryName(category)}
                                            </h3>

                                            <p>
                                                {getCategoryDescription(category) ||
                                                    "Explore our delicious selection."}
                                            </p>
                                        </div>

                                        <span className={styles.exploreLink}>
                                            Explore Category
                                            <ChevronRight size={17} />
                                        </span>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                )}

                <footer className={styles.footer}>
                    <span>CHAI CHEW TEA</span>
                    <p>Good food. Good mood. Good moments.</p>
                </footer>
            </div>
        </main>
    );
};

export default Menu;
