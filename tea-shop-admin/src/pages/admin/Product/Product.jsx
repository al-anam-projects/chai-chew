
import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Plus, Search, Edit, Eye, X, ImagePlus, Trash2,
    ChevronLeft, ChevronRight, Coffee, RefreshCw,
    Package, CheckCircle, XCircle, Clock, Filter,
    Save, Tag, IndianRupee, Upload
} from "lucide-react";

import styles from "./Product.module.css";
import productService from "../../../services/admin/productService";
import categoryService from "../../../services/admin/categoryService";

const PAGE_SIZE = 5;

const EMPTY_FORM = {
    productName: "",
    categoryId: "",
    description: "",
    aiDescription: "",
    preparingCost: "",
    sellingCost: "",
    discountType: "",
    discountValue: "",
    discountStartDate: "",
    discountEndDate: "",
    ingredients: "",
    tasteProfile: "",
    servingSize: "",
    preparationTimeMinutes: "",
    dietaryInformation: "",
    active: true,
    available: true,
    displayOrder: 0,
};

const IMAGE_FIELDS = [
    { key: "main", label: "Main Image", url: "mainImageUrl", upload: "uploadMainImage", remove: "deleteMainImage" },
    { key: "second", label: "Second Image", url: "secondImageUrl", upload: "uploadSecondImage", remove: "deleteSecondImage" },
    { key: "third", label: "Third Image", url: "thirdImageUrl", upload: "uploadThirdImage", remove: "deleteThirdImage" },
];

const formatPrice = (value) =>
    `₹${Number(value || 0).toFixed(2)}`;

const formatDate = (value) => {
    if (!value) return "—";
    return new Date(value).toLocaleDateString("en-IN");
};

const toDateTimeInput = (value) => {
    if (!value) return "";
    return String(value).slice(0, 16);
};

const getErrorMessage = (error) =>
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.response?.data?.detail ||
    error?.message ||
    "Something went wrong. Please try again.";

function ProductManagement() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);

    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [modalOpen, setModalOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState(null);

    const [form, setForm] = useState(EMPTY_FORM);
    const [images, setImages] = useState({
        main: null,
        second: null,
        third: null,
    });
    const [previews, setPreviews] = useState({
        main: "",
        second: "",
        third: "",
    });

    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");

    const showMessage = (text, type = "success") => {
        setMessage(text);
        setMessageType(type);
        window.setTimeout(() => setMessage(""), 3500);
    };

    const loadCategories = useCallback(async () => {
        try {
            const result = await categoryService.getAllCategories();
            setCategories(Array.isArray(result) ? result : result?.content || []);
        } catch (error) {
            showMessage(getErrorMessage(error), "error");
        }
    }, []);

    const loadProducts = useCallback(async () => {
        setLoading(true);

        try {
            let result;

            if (categoryFilter) {
                result = await productService.getProductsByCategory(
                    Number(categoryFilter), page, PAGE_SIZE
                );
            } else if (statusFilter === "ACTIVE") {
                result = await productService.getActiveProducts(page, PAGE_SIZE);
            } else if (statusFilter === "INACTIVE") {
                result = await productService.getProductsByStatus(false, page, PAGE_SIZE);
            } else {
                result = await productService.getAllProducts(page, PAGE_SIZE);
            }

            const content = result?.content || [];

            setProducts(content);
            setTotalPages(result?.totalPages || 0);
            setTotalElements(result?.totalElements || 0);
        } catch (error) {
            setProducts([]);
            setTotalPages(0);
            setTotalElements(0);
            showMessage(getErrorMessage(error), "error");
        } finally {
            setLoading(false);
        }
    }, [page, categoryFilter, statusFilter]);

    useEffect(() => {
        loadCategories();
    }, [loadCategories]);

    useEffect(() => {
        loadProducts();
    }, [loadProducts]);

    const filteredProducts = useMemo(() => {
        const term = search.trim().toLowerCase();

        if (!term) return products;

        return products.filter((product) =>
            product.productName?.toLowerCase().includes(term) ||
            product.categoryName?.toLowerCase().includes(term)
        );
    }, [products, search]);

    const stats = useMemo(() => ({
        active: products.filter((item) => item.active).length,
        inactive: products.filter((item) => !item.active).length,
        available: products.filter((item) => item.available).length,
    }), [products]);

    const resetImages = () => {
        Object.values(previews).forEach((url) => {
            if (url?.startsWith("blob:")) URL.revokeObjectURL(url);
        });

        setImages({ main: null, second: null, third: null });
        setPreviews({ main: "", second: "", third: "" });
    };

    const closeModal = () => {
        resetImages();
        setModalOpen(false);
        setEditingId(null);
        setForm(EMPTY_FORM);
        setErrors({});
    };

    const openCreateModal = () => {
        closeModal();
        setForm(EMPTY_FORM);
        setModalOpen(true);
    };

    const openEditModal = async (product) => {
        setLoading(true);

        try {
            const data = await productService.getProductById(product.id);

            setEditingId(data.id);
            setForm({
                productName: data.productName || "",
                categoryId: data.categoryId || "",
                description: data.description || "",
                aiDescription: data.aiDescription || "",
                preparingCost: data.preparingCost ?? "",
                sellingCost: data.sellingCost ?? "",
                discountType: data.discountType || "",
                discountValue: data.discountValue ?? "",
                discountStartDate: toDateTimeInput(data.discountStartDate),
                discountEndDate: toDateTimeInput(data.discountEndDate),
                ingredients: data.ingredients || "",
                tasteProfile: data.tasteProfile || "",
                servingSize: data.servingSize || "",
                preparationTimeMinutes: data.preparationTimeMinutes ?? "",
                dietaryInformation: data.dietaryInformation || "",
                active: data.active ?? true,
                available: data.available ?? true,
                displayOrder: data.displayOrder ?? 0,
            });

            setPreviews({
                main: data.mainImageUrl || "",
                second: data.secondImageUrl || "",
                third: data.thirdImageUrl || "",
            });

            setImages({ main: null, second: null, third: null });
            setErrors({});
            setModalOpen(true);
        } catch (error) {
            showMessage(getErrorMessage(error), "error");
        } finally {
            setLoading(false);
        }
    };

    const openViewModal = async (product) => {
        try {
            const data = await productService.getProductById(product.id);
            setSelectedProduct(data);
            setViewOpen(true);
        } catch (error) {
            showMessage(getErrorMessage(error), "error");
        }
    };

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
        }));

        setErrors((previous) => ({
            ...previous,
            [name]: "",
            form: "",
        }));
    };

    const handleImageChange = (key, file) => {
        if (!file) return;

        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (!allowedTypes.includes(file.type)) {
            showMessage("Only JPG, PNG and WEBP images are allowed.", "error");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showMessage("Image size cannot exceed 5 MB.", "error");
            return;
        }

        const oldPreview = previews[key];

        if (oldPreview?.startsWith("blob:")) {
            URL.revokeObjectURL(oldPreview);
        }

        setImages((previous) => ({ ...previous, [key]: file }));
        setPreviews((previous) => ({
            ...previous,
            [key]: URL.createObjectURL(file),
        }));
    };

    const validateForm = () => {
        const nextErrors = {};

        if (!form.productName.trim()) {
            nextErrors.productName = "Product name is required.";
        } else if (form.productName.trim().length > 150) {
            nextErrors.productName = "Maximum 150 characters allowed.";
        }

        if (!form.categoryId) {
            nextErrors.categoryId = "Please select a category.";
        }

        if (form.preparingCost === "" || Number(form.preparingCost) < 0) {
            nextErrors.preparingCost = "Enter a valid preparing cost.";
        }

        if (form.sellingCost === "" || Number(form.sellingCost) < 0) {
            nextErrors.sellingCost = "Enter a valid selling price.";
        }

        if (
            form.preparationTimeMinutes !== "" &&
            Number(form.preparationTimeMinutes) < 0
        ) {
            nextErrors.preparationTimeMinutes = "Cannot be negative.";
        }

        if (Number(form.displayOrder) < 0 || !Number.isInteger(Number(form.displayOrder))) {
            nextErrors.displayOrder = "Enter a valid non-negative number.";
        }

        const hasDiscount =
            form.discountType ||
            form.discountValue !== "" ||
            form.discountStartDate ||
            form.discountEndDate;

        if (hasDiscount) {
            if (!form.discountType) {
                nextErrors.discountType = "Select a discount type.";
            }

            if (form.discountValue === "" || Number(form.discountValue) <= 0) {
                nextErrors.discountValue = "Enter a discount greater than zero.";
            }

            if (!form.discountStartDate) {
                nextErrors.discountStartDate = "Start date is required.";
            }

            if (!form.discountEndDate) {
                nextErrors.discountEndDate = "End date is required.";
            }

            if (
                form.discountStartDate &&
                form.discountEndDate &&
                new Date(form.discountStartDate) >= new Date(form.discountEndDate)
            ) {
                nextErrors.discountEndDate = "End date must be after start date.";
            }

            if (
                form.discountType === "PERCENTAGE" &&
                Number(form.discountValue) > 100
            ) {
                nextErrors.discountValue = "Percentage cannot exceed 100.";
            }

            if (
                form.discountType === "FIXED" &&
                Number(form.discountValue) > Number(form.sellingCost)
            ) {
                nextErrors.discountValue = "Discount cannot exceed selling price.";
            }
        }

        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleSave = async (event) => {
        event.preventDefault();

        if (!validateForm()) {
            showMessage("Please correct the highlighted fields.", "error");
            return;
        }

        setSaving(true);

        try {
            const payload = {
                ...form,
                productName: form.productName.trim(),
                categoryId: Number(form.categoryId),
                preparingCost: Number(form.preparingCost),
                sellingCost: Number(form.sellingCost),
                discountType: form.discountType || null,
                discountValue: form.discountValue === "" ? null : Number(form.discountValue),
                discountStartDate: form.discountStartDate
                    ? `${form.discountStartDate}:00`
                    : null,
                discountEndDate: form.discountEndDate
                    ? `${form.discountEndDate}:00`
                    : null,
                preparationTimeMinutes:
                    form.preparationTimeMinutes === ""
                        ? null
                        : Number(form.preparationTimeMinutes),
                displayOrder: Number(form.displayOrder || 0),
            };

            const saved = editingId
                ? await productService.updateProduct(editingId, payload)
                : await productService.createProduct(payload);

            const productId = saved?.id || editingId;

            if (!productId) {
                throw new Error("Product was saved, but its ID was not returned. Check the API response.");
            }

            for (const imageField of IMAGE_FIELDS) {
                const file = images[imageField.key];

                if (file) {
                    await productService[imageField.upload](productId, file);
                }
            }

            closeModal();
            showMessage(editingId ? "Product updated successfully." : "Product created successfully.");
            await loadProducts();
        } catch (error) {
            const backendMessage = getErrorMessage(error);

            if (error?.response?.data?.errors) {
                const backendErrors = error.response.data.errors;
                setErrors((previous) => ({ ...previous, ...backendErrors }));
            } else {
                setErrors((previous) => ({ ...previous, form: backendMessage }));
            }

            showMessage(backendMessage, "error");
        } finally {
            setSaving(false);
        }
    };

    const handleRemoveImage = async (productId, imageField) => {
        if (!window.confirm(`Remove ${imageField.label.toLowerCase()}?`)) return;

        try {
            await productService[imageField.remove](productId);

            setPreviews((previous) => ({
                ...previous,
                [imageField.key]: "",
            }));

            showMessage(`${imageField.label} removed successfully.`);
            await loadProducts();
        } catch (error) {
            showMessage(getErrorMessage(error), "error");
        }
    };

    const handleStatusChange = async (product, field) => {
        try {
            const payload = {
                productName: product.productName,
                categoryId: product.categoryId,
                description: product.description,
                aiDescription: product.aiDescription,
                preparingCost: product.preparingCost,
                sellingCost: product.sellingCost,
                discountType: product.discountType,
                discountValue: product.discountValue,
                discountStartDate: product.discountStartDate,
                discountEndDate: product.discountEndDate,
                ingredients: product.ingredients,
                tasteProfile: product.tasteProfile,
                servingSize: product.servingSize,
                preparationTimeMinutes: product.preparationTimeMinutes,
                dietaryInformation: product.dietaryInformation,
                active: field === "active" ? !product.active : product.active,
                available: field === "available" ? !product.available : product.available,
                displayOrder: product.displayOrder,
            };

            await productService.updateProduct(product.id, payload);
            showMessage("Product status updated.");
            await loadProducts();
        } catch (error) {
            showMessage(getErrorMessage(error), "error");
        }
    };

    const changePage = (nextPage) => {
        if (nextPage < 0 || nextPage >= totalPages) return;
        setPage(nextPage);
    };

    const handleFilterChange = (setter, value) => {
        setter(value);
        setPage(0);
    };

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div>
                    <span className={styles.eyebrow}>MENU MANAGEMENT</span>
                    <h1>Products</h1>
                    <p>Manage your tea shop products, prices, discounts and availability.</p>
                </div>

                <button className={styles.primaryButton} onClick={openCreateModal}>
                    <Plus size={18} />
                    Add Product
                </button>
            </div>

            {message && (
                <div className={`${styles.toast} ${messageType === "error" ? styles.toastError : ""}`}>
                    {messageType === "error" ? <XCircle size={18} /> : <CheckCircle size={18} />}
                    <span>{message}</span>
                    <button onClick={() => setMessage("")}><X size={16} /></button>
                </div>
            )}

            <div className={styles.stats}>
                <div className={styles.statCard}>
                    <div className={styles.statIcon}><Package size={20} /></div>
                    <div><span>Products on this page</span><strong>{products.length}</strong></div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon}><CheckCircle size={20} /></div>
                    <div><span>Active on this page</span><strong>{stats.active}</strong></div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon}><XCircle size={20} /></div>
                    <div><span>Inactive on this page</span><strong>{stats.inactive}</strong></div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statIcon}><Coffee size={20} /></div>
                    <div><span>Available on this page</span><strong>{stats.available}</strong></div>
                </div>
            </div>

            <section className={styles.content}>
                <div className={styles.toolbar}>
                    <div className={styles.searchBox}>
                        <Search size={18} />
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search products on this page..."
                        />
                        {search && <button onClick={() => setSearch("")}><X size={16} /></button>}
                    </div>

                    <div className={styles.filters}>
                        <div className={styles.filterBox}>
                            <Filter size={16} />
                            <select
                                value={categoryFilter}
                                onChange={(event) => handleFilterChange(setCategoryFilter, event.target.value)}
                            >
                                <option value="">All Categories</option>
                                {categories.map((category) => (
                                    <option key={category.id} value={category.id}>
                                        {category.categoryName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <select
                            className={styles.statusSelect}
                            value={statusFilter}
                            onChange={(event) => handleFilterChange(setStatusFilter, event.target.value)}
                        >
                            <option value="ALL">All Status</option>
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                        </select>

                        <button className={styles.iconButton} onClick={loadProducts} title="Refresh">
                            <RefreshCw size={17} />
                        </button>
                    </div>
                </div>

                <div className={styles.tableHeading}>
                    <div>
                        <h2>Product List</h2>
                        <span>{totalElements} total products</span>
                    </div>
                    <span className={styles.pageSize}>5 products per page</span>
                </div>

                {loading ? (
                    <div className={styles.loading}>
                        <RefreshCw className={styles.spin} size={24} />
                        <span>Loading products...</span>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className={styles.empty}>
                        <Coffee size={38} />
                        <h3>No products found</h3>
                        <p>Try changing your search or filters, or add a new product.</p>
                        <button className={styles.primaryButton} onClick={openCreateModal}>
                            <Plus size={17} /> Add Product
                        </button>
                    </div>
                ) : (
                    <div className={styles.tableWrap}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Category</th>
                                    <th>Preparing Cost</th>
                                    <th>Selling Price</th>
                                    <th>Final Price</th>
                                    <th>Status</th>
                                    <th>Availability</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredProducts.map((product) => (
                                    <tr key={product.id}>
                                        <td>
                                            <div className={styles.productCell}>
                                                {product.mainImageUrl ? (
                                                    <img src={product.mainImageUrl} alt={product.productName} />
                                                ) : (
                                                    <div className={styles.imagePlaceholder}><Coffee size={21} /></div>
                                                )}
                                                <div>
                                                    <strong>{product.productName}</strong>
                                                    <small>#{product.id}</small>
                                                </div>
                                            </div>
                                        </td>
                                        <td>{product.categoryName || "—"}</td>
                                        <td>{formatPrice(product.preparingCost)}</td>
                                        <td>{formatPrice(product.sellingCost)}</td>
                                        <td>
                                            <strong className={styles.finalPrice}>{formatPrice(product.finalPrice)}</strong>
                                            {product.discountActive && <small className={styles.discountLabel}>Discount active</small>}
                                        </td>
                                        <td>
                                            <span className={`${styles.badge} ${product.active ? styles.activeBadge : styles.inactiveBadge}`}>
                                                {product.active ? "Active" : "Inactive"}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                className={`${styles.availabilityButton} ${product.available ? styles.available : styles.unavailable}`}
                                                onClick={() => handleStatusChange(product, "available")}
                                            >
                                                {product.available ? "Available" : "Unavailable"}
                                            </button>
                                        </td>
                                        <td>
                                            <div className={styles.actions}>
                                                <button title="View" onClick={() => openViewModal(product)}><Eye size={17} /></button>
                                                <button title="Edit" onClick={() => openEditModal(product)}><Edit size={17} /></button>
                                                <button
                                                    title={product.active ? "Deactivate" : "Activate"}
                                                    onClick={() => handleStatusChange(product, "active")}
                                                >
                                                    {product.active ? <XCircle size={17} /> : <CheckCircle size={17} />}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className={styles.pagination}>
                    <span>
                        Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
                    </span>
                    <div>
                        <button disabled={page === 0 || loading} onClick={() => changePage(page - 1)}>
                            <ChevronLeft size={17} /> Previous
                        </button>
                        {Array.from({ length: totalPages }, (_, index) => index).map((number) => (
                            <button
                                key={number}
                                className={page === number ? styles.currentPage : ""}
                                disabled={loading}
                                onClick={() => changePage(number)}
                            >
                                {number + 1}
                            </button>
                        ))}
                        <button disabled={page >= totalPages - 1 || loading} onClick={() => changePage(page + 1)}>
                            Next <ChevronRight size={17} />
                        </button>
                    </div>
                </div>
            </section>

            {modalOpen && (
                <div className={styles.modalOverlay} onMouseDown={(event) => {
                    if (event.target === event.currentTarget && !saving) closeModal();
                }}>
                    <form className={styles.modal} onSubmit={handleSave}>
                        <div className={styles.modalHeader}>
                            <div>
                                <span className={styles.eyebrow}>PRODUCT DETAILS</span>
                                <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>
                            </div>
                            <button type="button" className={styles.closeButton} onClick={closeModal} disabled={saving}>
                                <X size={21} />
                            </button>
                        </div>

                        {errors.form && <div className={styles.formError}>{errors.form}</div>}

                        <div className={styles.formBody}>
                            <section className={styles.formSection}>
                                <h3>Basic Information</h3>
                                <div className={styles.formGrid}>
                                    <div className={styles.field}>
                                        <label>Product Name <span>*</span></label>
                                        <input name="productName" value={form.productName} onChange={handleChange} maxLength={150} placeholder="e.g. Masala Tea" />
                                        {errors.productName && <small className={styles.fieldError}>{errors.productName}</small>}
                                    </div>

                                    <div className={styles.field}>
                                        <label>Category <span>*</span></label>
                                        <select name="categoryId" value={form.categoryId} onChange={handleChange}>
                                            <option value="">Select category</option>
                                            {categories.filter((item) => item.active !== false).map((category) => (
                                                <option key={category.id} value={category.id}>{category.categoryName}</option>
                                            ))}
                                        </select>
                                        {errors.categoryId && <small className={styles.fieldError}>{errors.categoryId}</small>}
                                    </div>

                                    <div className={`${styles.field} ${styles.fullWidth}`}>
                                        <label>Description</label>
                                        <textarea name="description" value={form.description} onChange={handleChange} rows={3} placeholder="Describe this product..." />
                                    </div>

                                    <div className={`${styles.field} ${styles.fullWidth}`}>
                                        <label>AI Description</label>
                                        <textarea name="aiDescription" value={form.aiDescription} onChange={handleChange} rows={3} placeholder="Additional description for AI recommendations..." />
                                    </div>
                                </div>
                            </section>

                            <section className={styles.formSection}>
                                <h3><IndianRupee size={17} /> Pricing</h3>
                                <div className={styles.formGrid}>
                                    <div className={styles.field}>
                                        <label>Preparing Cost (₹) <span>*</span></label>
                                        <input type="number" min="0" step="0.01" name="preparingCost" value={form.preparingCost} onChange={handleChange} placeholder="0.00" />
                                        {errors.preparingCost && <small className={styles.fieldError}>{errors.preparingCost}</small>}
                                    </div>
                                    <div className={styles.field}>
                                        <label>Selling Price (₹) <span>*</span></label>
                                        <input type="number" min="0" step="0.01" name="sellingCost" value={form.sellingCost} onChange={handleChange} placeholder="0.00" />
                                        {errors.sellingCost && <small className={styles.fieldError}>{errors.sellingCost}</small>}
                                    </div>
                                    <div className={styles.pricePreview}>
                                        <span>Estimated profit before discount</span>
                                        <strong>
                                            {formatPrice(Number(form.sellingCost || 0) - Number(form.preparingCost || 0))}
                                        </strong>
                                    </div>
                                </div>
                            </section>

                            <section className={styles.formSection}>
                                <h3><Tag size={17} /> Discount Settings</h3>
                                <p className={styles.sectionHint}>Leave all discount fields empty if this product has no discount.</p>
                                <div className={styles.formGrid}>
                                    <div className={styles.field}>
                                        <label>Discount Type</label>
                                        <select name="discountType" value={form.discountType} onChange={handleChange}>
                                            <option value="">No Discount</option>
                                            <option value="PERCENTAGE">Percentage (%)</option>
                                            <option value="FIXED">Fixed Amount (₹)</option>
                                        </select>
                                        {errors.discountType && <small className={styles.fieldError}>{errors.discountType}</small>}
                                    </div>
                                    <div className={styles.field}>
                                        <label>Discount Value</label>
                                        <input type="number" min="0" step="0.01" name="discountValue" value={form.discountValue} onChange={handleChange} placeholder="0" disabled={!form.discountType} />
                                        {errors.discountValue && <small className={styles.fieldError}>{errors.discountValue}</small>}
                                    </div>
                                    <div className={styles.field}>
                                        <label>Discount Start</label>
                                        <input type="datetime-local" name="discountStartDate" value={form.discountStartDate} onChange={handleChange} disabled={!form.discountType} />
                                        {errors.discountStartDate && <small className={styles.fieldError}>{errors.discountStartDate}</small>}
                                    </div>
                                    <div className={styles.field}>
                                        <label>Discount End</label>
                                        <input type="datetime-local" name="discountEndDate" value={form.discountEndDate} onChange={handleChange} disabled={!form.discountType} />
                                        {errors.discountEndDate && <small className={styles.fieldError}>{errors.discountEndDate}</small>}
                                    </div>
                                </div>
                            </section>

                            <section className={styles.formSection}>
                                <h3><ImagePlus size={17} /> Product Images</h3>
                                <p className={styles.sectionHint}>Upload up to 3 images. JPG, PNG or WEBP. Maximum 5 MB each.</p>
                                <div className={styles.imageGrid}>
                                    {IMAGE_FIELDS.map((imageField) => (
                                        <div className={styles.imageField} key={imageField.key}>
                                            <label>{imageField.label}</label>
                                            <div className={styles.imagePreview}>
                                                {previews[imageField.key] ? (
                                                    <img src={previews[imageField.key]} alt={imageField.label} />
                                                ) : (
                                                    <div className={styles.imageEmpty}><ImagePlus size={26} /><span>No image</span></div>
                                                )}
                                            </div>
                                            <div className={styles.imageActions}>
                                                <label className={styles.uploadButton}>
                                                    <Upload size={15} /> Choose
                                                    <input
                                                        type="file"
                                                        accept="image/jpeg,image/png,image/webp"
                                                        onChange={(event) => {
                                                            handleImageChange(imageField.key, event.target.files?.[0]);
                                                            event.target.value = "";
                                                        }}
                                                    />
                                                </label>
                                                {editingId && previews[imageField.key] && (
                                                    <button
                                                        type="button"
                                                        className={styles.removeImageButton}
                                                        onClick={() => {
                                                            if (images[imageField.key]) {
                                                                const preview = previews[imageField.key];
                                                                if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
                                                                setImages((old) => ({ ...old, [imageField.key]: null }));
                                                                setPreviews((old) => ({ ...old, [imageField.key]: "" }));
                                                            } else {
                                                                handleRemoveImage(editingId, imageField);
                                                            }
                                                        }}
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            <section className={styles.formSection}>
                                <h3>Product Information</h3>
                                <div className={styles.formGrid}>
                                    <div className={`${styles.field} ${styles.fullWidth}`}>
                                        <label>Ingredients</label>
                                        <textarea name="ingredients" value={form.ingredients} onChange={handleChange} rows={2} placeholder="Tea powder, milk, sugar..." />
                                    </div>
                                    <div className={styles.field}>
                                        <label>Taste Profile</label>
                                        <input name="tasteProfile" value={form.tasteProfile} onChange={handleChange} maxLength={100} placeholder="Strong, sweet, spicy..." />
                                    </div>
                                    <div className={styles.field}>
                                        <label>Serving Size</label>
                                        <input name="servingSize" value={form.servingSize} onChange={handleChange} maxLength={100} placeholder="150 ml / 1 cup" />
                                    </div>
                                    <div className={styles.field}>
                                        <label>Preparation Time (minutes)</label>
                                        <input type="number" min="0" name="preparationTimeMinutes" value={form.preparationTimeMinutes} onChange={handleChange} placeholder="e.g. 5" />
                                        {errors.preparationTimeMinutes && <small className={styles.fieldError}>{errors.preparationTimeMinutes}</small>}
                                    </div>
                                    <div className={styles.field}>
                                        <label>Dietary Information</label>
                                        <input name="dietaryInformation" value={form.dietaryInformation} onChange={handleChange} placeholder="Vegetarian, contains milk..." />
                                    </div>
                                </div>
                            </section>

                            <section className={styles.formSection}>
                                <h3>Product Settings</h3>
                                <div className={styles.formGrid}>
                                    <div className={styles.field}>
                                        <label>Display Order</label>
                                        <input type="number" min="0" name="displayOrder" value={form.displayOrder} onChange={handleChange} />
                                        {errors.displayOrder && <small className={styles.fieldError}>{errors.displayOrder}</small>}
                                    </div>
                                    <div className={styles.toggleGroup}>
                                        <label className={styles.toggleRow}>
                                            <span><strong>Active</strong><small>Show this product in management and menu.</small></span>
                                            <input type="checkbox" name="active" checked={form.active} onChange={handleChange} />
                                        </label>
                                        <label className={styles.toggleRow}>
                                            <span><strong>Available</strong><small>Allow customers to order this product.</small></span>
                                            <input type="checkbox" name="available" checked={form.available} onChange={handleChange} />
                                        </label>
                                    </div>
                                </div>
                            </section>
                        </div>

                        <div className={styles.modalFooter}>
                            <button type="button" className={styles.secondaryButton} onClick={closeModal} disabled={saving}>
                                Cancel
                            </button>
                            <button type="submit" className={styles.primaryButton} disabled={saving}>
                                {saving ? <RefreshCw className={styles.spin} size={17} /> : <Save size={17} />}
                                {saving ? "Saving..." : editingId ? "Update Product" : "Create Product"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {viewOpen && selectedProduct && (
                <div className={styles.modalOverlay} onMouseDown={(event) => {
                    if (event.target === event.currentTarget) setViewOpen(false);
                }}>
                    <div className={`${styles.modal} ${styles.viewModal}`}>
                        <div className={styles.modalHeader}>
                            <div>
                                <span className={styles.eyebrow}>PRODUCT INFORMATION</span>
                                <h2>{selectedProduct.productName}</h2>
                            </div>
                            <button className={styles.closeButton} onClick={() => setViewOpen(false)}><X size={21} /></button>
                        </div>

                        <div className={styles.formBody}>
                            <div className={styles.detailImages}>
                                {IMAGE_FIELDS.map((field) => (
                                    selectedProduct[field.url] ? (
                                        <img key={field.key} src={selectedProduct[field.url]} alt={field.label} />
                                    ) : null
                                ))}
                                {!selectedProduct.mainImageUrl && !selectedProduct.secondImageUrl && !selectedProduct.thirdImageUrl && (
                                    <div className={styles.detailNoImage}><Coffee size={32} />No product images</div>
                                )}
                            </div>

                            <div className={styles.detailGrid}>
                                <Detail label="Category" value={selectedProduct.categoryName} />
                                <Detail label="Product ID" value={selectedProduct.id} />
                                <Detail label="Preparing Cost" value={formatPrice(selectedProduct.preparingCost)} />
                                <Detail label="Selling Price" value={formatPrice(selectedProduct.sellingCost)} />
                                <Detail label="Final Price" value={formatPrice(selectedProduct.finalPrice)} />
                                <Detail label="Discount" value={selectedProduct.discountActive ? `${selectedProduct.discountValue} ${selectedProduct.discountType}` : "No active discount"} />
                                <Detail label="Taste Profile" value={selectedProduct.tasteProfile} />
                                <Detail label="Serving Size" value={selectedProduct.servingSize} />
                                <Detail label="Preparation Time" value={selectedProduct.preparationTimeMinutes != null ? `${selectedProduct.preparationTimeMinutes} minutes` : ""} />
                                <Detail label="Dietary Information" value={selectedProduct.dietaryInformation} />
                                <Detail label="Display Order" value={selectedProduct.displayOrder} />
                                <Detail label="Active" value={selectedProduct.active ? "Yes" : "No"} />
                                <Detail label="Available" value={selectedProduct.available ? "Yes" : "No"} />
                                <Detail label="Created" value={formatDate(selectedProduct.createdAt)} />
                                <Detail label="Updated" value={formatDate(selectedProduct.updatedAt)} />
                            </div>

                            <Detail label="Description" value={selectedProduct.description} />
                            <Detail label="AI Description" value={selectedProduct.aiDescription} />
                            <Detail label="Ingredients" value={selectedProduct.ingredients} />
                        </div>

                        <div className={styles.modalFooter}>
                            <button className={styles.secondaryButton} onClick={() => setViewOpen(false)}>Close</button>
                            <button className={styles.primaryButton} onClick={() => {
                                setViewOpen(false);
                                openEditModal(selectedProduct);
                            }}>
                                <Edit size={16} /> Edit Product
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function Detail({ label, value }) {
    return (
        <div className={styles.detailItem}>
            <span>{label}</span>
            <strong>{value === null || value === undefined || value === "" ? "—" : value}</strong>
        </div>
    );
}

export default ProductManagement;
