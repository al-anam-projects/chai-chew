
import { useCallback, useEffect, useRef, useState } from "react";
import {
    Search,
    Plus,
    Pencil,
    ImagePlus,
    Trash2,
    ChevronLeft,
    ChevronRight,
    X,
    FolderOpen,
    RefreshCw,
    CheckCircle,
    XCircle,
    Upload,
} from "lucide-react";

import categoryService from "../../../services/admin/categoryService";
import styles from "./Category.module.css";

const emptyForm = {
    categoryName: "",
    description: "",
    aiDescription: "",
    displayOrder: 0,
    active: true,
};

function CategoryManagement() {
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [totalElements, setTotalElements] = useState(0);

    const [keyword, setKeyword] = useState("");
    const [filter, setFilter] = useState("ALL");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState(emptyForm);
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState("");

    const [errors, setErrors] = useState({});
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("success");

    const fileInputRef = useRef(null);

    const showMessage = (text, type = "success") => {
        setMessage(text);
        setMessageType(type);

        window.setTimeout(() => {
            setMessage("");
        }, 3500);
    };

    const getErrorMessage = (error) => {
        return (
            error.response?.data?.detail ||
            error.response?.data?.message ||
            error.response?.data?.error ||
            error.message ||
            "Something went wrong"
        );
    };

    const loadCategories = useCallback(async () => {
        setLoading(true);

        try {
            const response = await categoryService.getAllCategories(
                page,
                keyword
            );

            setCategories(response.content || []);
            setTotalPages(response.totalPages || 0);
            setTotalElements(response.totalElements || 0);
        } catch (error) {
            showMessage(getErrorMessage(error), "error");
        } finally {
            setLoading(false);
        }
    }, [page, keyword]);

    useEffect(() => {
        loadCategories();
    }, [loadCategories]);

    const filteredCategories = categories.filter((category) => {
        if (filter === "ACTIVE") return category.active === true;
        if (filter === "INACTIVE") return category.active === false;
        return true;
    });

    const activeCount = categories.filter((item) => item.active).length;
    const inactiveCount = categories.filter((item) => !item.active).length;

    const clearImagePreview = () => {
        if (imagePreview.startsWith("blob:")) {
            URL.revokeObjectURL(imagePreview);
        }

        setImagePreview("");
        setSelectedImage(null);
    };

    const closeModal = () => {
        clearImagePreview();
        setModalOpen(false);
        setEditingId(null);
        setForm(emptyForm);
        setErrors({});
    };

    const openCreateModal = () => {
        clearImagePreview();
        setEditingId(null);
        setForm(emptyForm);
        setErrors({});
        setModalOpen(true);
    };

    const openEditModal = (category) => {
        clearImagePreview();

        setEditingId(category.id);

        setForm({
            categoryName: category.categoryName || "",
            description: category.description || "",
            aiDescription: category.aiDescription || "",
            displayOrder: category.displayOrder ?? 0,
            active: category.active ?? true,
        });

        setImagePreview(category.imageUrl || "");
        setErrors({});
        setModalOpen(true);
    };

    const handleInputChange = (event) => {
        const { name, value, type, checked } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
        }));

        setErrors((previous) => ({
            ...previous,
            [name]: "",
        }));
    };

    const handleImageChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            showMessage("Only JPG, PNG and WEBP images are allowed", "error");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showMessage("Image size cannot exceed 5 MB", "error");
            event.target.value = "";
            return;
        }

        if (imagePreview.startsWith("blob:")) {
            URL.revokeObjectURL(imagePreview);
        }

        setSelectedImage(file);
        setImagePreview(URL.createObjectURL(file));
    };

    const validateForm = () => {
        const newErrors = {};

        if (!form.categoryName.trim()) {
            newErrors.categoryName = "Category name is required";
        } else if (form.categoryName.trim().length > 100) {
            newErrors.categoryName = "Maximum 100 characters allowed";
        }

        const order = Number(form.displayOrder);

        if (!Number.isInteger(order) || order < 0) {
            newErrors.displayOrder = "Enter a valid display order";
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!validateForm()) return;

        setSaving(true);

        try {
            const payload = {
                categoryName: form.categoryName.trim(),
                description: form.description,
                aiDescription: form.aiDescription,
                displayOrder: Number(form.displayOrder),
                active: form.active,
            };

            let savedCategory;

            if (editingId) {
                savedCategory = await categoryService.updateCategory(
                    editingId,
                    payload
                );
            } else {
                savedCategory = await categoryService.createCategory(payload);
            }

            if (selectedImage) {
                await categoryService.uploadCategoryImage(
                    savedCategory.id,
                    selectedImage
                );
            }

            closeModal();

            showMessage(
                editingId
                    ? "Category updated successfully"
                    : "Category created successfully"
            );

            // Reload first page after creating a category.
            if (!editingId) {
                setPage(0);
            } else {
                await loadCategories();
            }
        } catch (error) {
            const status = error.response?.status;
            const serverMessage = getErrorMessage(error);

            if (status === 409) {
                setErrors({
                    categoryName: serverMessage,
                });
            } else {
                showMessage(serverMessage, "error");
            }
        } finally {
            setSaving(false);
        }
    };

    const handleStatusChange = async (category) => {
        try {
            await categoryService.updateCategoryStatus(
                category.id,
                !category.active
            );

            showMessage(
                category.active
                    ? "Category deactivated"
                    : "Category activated"
            );

            await loadCategories();
        } catch (error) {
            showMessage(getErrorMessage(error), "error");
        }
    };

    const handleDeleteImage = async (category) => {
        if (!window.confirm("Are you sure you want to delete this image?")) {
            return;
        }

        try {
            await categoryService.deleteCategoryImage(category.id);

            showMessage("Category image deleted successfully");

            await loadCategories();
        } catch (error) {
            showMessage(getErrorMessage(error), "error");
        }
    };

    const handleSearchChange = (event) => {
        setKeyword(event.target.value);
        setPage(0);
    };

    const goToPage = (nextPage) => {
        if (nextPage < 0 || nextPage >= totalPages) return;
        setPage(nextPage);
    };

    const pageNumbers = Array.from(
        { length: totalPages },
        (_, index) => index
    );

    return (
        <div className={styles.page}>

            <div className={styles.header}>
                <div>
                    <h1>Category Management</h1>
                    <p>Manage your tea shop menu categories.</p>
                </div>

                <button
                    className={styles.addButton}
                    onClick={openCreateModal}
                >
                    <Plus size={18} />
                    Add Category
                </button>
            </div>

            {message && (
                <div
                    className={`${styles.toast} ${
                        messageType === "error"
                            ? styles.toastError
                            : styles.toastSuccess
                    }`}
                >
                    {message}
                </div>
            )}

            <div className={styles.stats}>
                <div className={styles.statCard}>
                    <span>Total Categories</span>
                    <strong>{totalElements}</strong>
                </div>

                <div className={styles.statCard}>
                    <span>Active on This Page</span>
                    <strong>{activeCount}</strong>
                </div>

                <div className={styles.statCard}>
                    <span>Inactive on This Page</span>
                    <strong>{inactiveCount}</strong>
                </div>
            </div>

            <div className={styles.toolbar}>
                <div className={styles.searchBox}>
                    <Search size={18} />

                    <input
                        type="text"
                        placeholder="Search category name..."
                        value={keyword}
                        onChange={handleSearchChange}
                    />

                    {keyword && (
                        <button
                            type="button"
                            onClick={() => {
                                setKeyword("");
                                setPage(0);
                            }}
                            aria-label="Clear search"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>

                <select
                    value={filter}
                    onChange={(event) => setFilter(event.target.value)}
                    className={styles.filterSelect}
                >
                    <option value="ALL">All Categories</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                </select>

                <button
                    className={styles.refreshButton}
                    onClick={loadCategories}
                    disabled={loading}
                    title="Refresh"
                >
                    <RefreshCw size={17} />
                </button>
            </div>

            {loading ? (
                <div className={styles.loading}>
                    <RefreshCw className={styles.spin} size={25} />
                    <span>Loading categories...</span>
                </div>
            ) : filteredCategories.length === 0 ? (
                <div className={styles.empty}>
                    <FolderOpen size={42} />
                    <h3>No categories found</h3>
                    <p>
                        {keyword
                            ? "Try another search keyword."
                            : "Add your first category to get started."}
                    </p>
                </div>
            ) : (
                <div className={styles.categoryGrid}>
                    {filteredCategories.map((category) => (
                        <article
                            className={styles.categoryCard}
                            key={category.id}
                        >
                            <div className={styles.imageWrapper}>
                                {category.imageUrl ? (
                                    <img
                                        src={category.imageUrl}
                                        alt={category.categoryName}
                                        className={styles.categoryImage}
                                    />
                                ) : (
                                    <div className={styles.imagePlaceholder}>
                                        <ImagePlus size={34} />
                                        <span>No image</span>
                                    </div>
                                )}

                                <span
                                    className={`${styles.status} ${
                                        category.active
                                            ? styles.active
                                            : styles.inactive
                                    }`}
                                >
                                    {category.active ? "Active" : "Inactive"}
                                </span>
                            </div>

                            <div className={styles.cardContent}>
                                <div className={styles.cardTitle}>
                                    <h3>{category.categoryName}</h3>
                                    <span>#{category.displayOrder}</span>
                                </div>

                                <p className={styles.description}>
                                    {category.description ||
                                        "No description added."}
                                </p>

                                <div className={styles.cardActions}>
                                    <button
                                        className={styles.editButton}
                                        onClick={() => openEditModal(category)}
                                    >
                                        <Pencil size={15} />
                                        Edit
                                    </button>

                                    <button
                                        className={styles.statusButton}
                                        onClick={() =>
                                            handleStatusChange(category)
                                        }
                                    >
                                        {category.active ? (
                                            <>
                                                <XCircle size={15} />
                                                Deactivate
                                            </>
                                        ) : (
                                            <>
                                                <CheckCircle size={15} />
                                                Activate
                                            </>
                                        )}
                                    </button>
                                </div>

                                {category.imageUrl && (
                                    <button
                                        className={styles.deleteImageButton}
                                        onClick={() =>
                                            handleDeleteImage(category)
                                        }
                                    >
                                        <Trash2 size={14} />
                                        Remove image
                                    </button>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {!loading && totalPages > 0 && (
                <div className={styles.pagination}>
                    <div className={styles.paginationInfo}>
                        Showing page {page + 1} of {totalPages}
                        <span>
                            {totalElements} categories total
                        </span>
                    </div>

                    <div className={styles.paginationControls}>
                        <button
                            className={styles.pageButton}
                            disabled={page === 0}
                            onClick={() => goToPage(page - 1)}
                        >
                            <ChevronLeft size={17} />
                            Previous
                        </button>

                        {pageNumbers.map((number) => (
                            <button
                                key={number}
                                className={`${styles.pageNumber} ${
                                    page === number ? styles.currentPage : ""
                                }`}
                                onClick={() => goToPage(number)}
                            >
                                {number + 1}
                            </button>
                        ))}

                        <button
                            className={styles.pageButton}
                            disabled={page >= totalPages - 1}
                            onClick={() => goToPage(page + 1)}
                        >
                            Next
                            <ChevronRight size={17} />
                        </button>
                    </div>
                </div>
            )}

            {modalOpen && (
                <div className={styles.modalOverlay}>
                    <div className={styles.modal}>
                        <div className={styles.modalHeader}>
                            <div>
                                <h2>
                                    {editingId
                                        ? "Edit Category"
                                        : "Add Category"}
                                </h2>
                                <p>
                                    Enter category details and upload an image.
                                </p>
                            </div>

                            <button
                                className={styles.closeButton}
                                onClick={closeModal}
                                type="button"
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className={styles.modalBody}>

                                <div className={styles.formGroup}>
                                    <label>
                                        Category Name
                                        <span>*</span>
                                    </label>

                                    <input
                                        name="categoryName"
                                        value={form.categoryName}
                                        onChange={handleInputChange}
                                        placeholder="Example: Tea"
                                        maxLength={100}
                                    />

                                    {errors.categoryName && (
                                        <small className={styles.fieldError}>
                                            {errors.categoryName}
                                        </small>
                                    )}
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Description</label>

                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={handleInputChange}
                                        placeholder="Enter category description"
                                        rows={3}
                                    />
                                </div>

                                <div className={styles.formGroup}>
                                    <label>AI Description</label>

                                    <textarea
                                        name="aiDescription"
                                        value={form.aiDescription}
                                        onChange={handleInputChange}
                                        placeholder="Enter additional information for AI recommendations"
                                        rows={3}
                                    />
                                </div>

                                <div className={styles.formRow}>
                                    <div className={styles.formGroup}>
                                        <label>Display Order</label>

                                        <input
                                            type="number"
                                            name="displayOrder"
                                            min="0"
                                            value={form.displayOrder}
                                            onChange={handleInputChange}
                                        />

                                        {errors.displayOrder && (
                                            <small className={styles.fieldError}>
                                                {errors.displayOrder}
                                            </small>
                                        )}
                                    </div>

                                    <div className={styles.formGroup}>
                                        <label>Status</label>

                                        <label className={styles.checkboxLabel}>
                                            <input
                                                type="checkbox"
                                                name="active"
                                                checked={form.active}
                                                onChange={handleInputChange}
                                            />
                                            Active
                                        </label>
                                    </div>
                                </div>

                                <div className={styles.formGroup}>
                                    <label>Category Image</label>

                                    <div className={styles.uploadArea}>
                                        {imagePreview ? (
                                            <div className={styles.previewBox}>
                                                <img
                                                    src={imagePreview}
                                                    alt="Category preview"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        clearImagePreview();

                                                        if (fileInputRef.current) {
                                                            fileInputRef.current.value = "";
                                                        }
                                                    }}
                                                >
                                                    <X size={16} />
                                                    Remove
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                type="button"
                                                className={styles.uploadButton}
                                                onClick={() =>
                                                    fileInputRef.current?.click()
                                                }
                                            >
                                                <Upload size={25} />
                                                <strong>Choose an image</strong>
                                                <span>
                                                    JPG, PNG or WEBP · Maximum 5 MB
                                                </span>
                                            </button>
                                        )}

                                        <input
                                            ref={fileInputRef}
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={handleImageChange}
                                            hidden
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className={styles.modalFooter}>
                                <button
                                    type="button"
                                    className={styles.cancelButton}
                                    onClick={closeModal}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className={styles.saveButton}
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Category"
                                            : "Create Category"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default CategoryManagement;
