
import apiService from "../apiService";

// =========================================
// ADMIN - GET ALL PRODUCTS
// =========================================

const getAllProducts = async (page = 0, size = 5) => {
    const response = await apiService.get("/admin/products", {
        params: { page, size },
    });

    return response.data;
};


// =========================================
// ADMIN - GET PRODUCTS BY CATEGORY
// =========================================

const getProductsByCategory = async (
    categoryId,
    page = 0,
    size = 5
) => {
    const response = await apiService.get(
        `/admin/products/category/${categoryId}`,
        {
            params: { page, size },
        }
    );

    return response.data;
};


// =========================================
// ADMIN - GET ACTIVE PRODUCTS
// =========================================

const getActiveProducts = async (page = 0, size = 5) => {
    const response = await apiService.get("/admin/products/active", {
        params: { page, size },
    });

    return response.data;
};


// =========================================
// ADMIN - GET PRODUCTS BY STATUS
// =========================================

const getProductsByStatus = async (
    active,
    page = 0,
    size = 5
) => {
    const response = await apiService.get("/admin/products/status", {
        params: { active, page, size },
    });

    return response.data;
};


// =========================================
// ADMIN - GET PRODUCT BY ID
// =========================================

const getProductById = async (id) => {
    const response = await apiService.get(`/admin/products/${id}`);

    return response.data;
};


// =========================================
// ADMIN - CREATE PRODUCT
// =========================================

const createProduct = async (productData) => {
    const response = await apiService.post(
        "/admin/products",
        productData
    );

    return response.data;
};


// =========================================
// ADMIN - UPDATE PRODUCT
// =========================================

const updateProduct = async (id, productData) => {
    const response = await apiService.put(
        `/admin/products/${id}`,
        productData
    );

    return response.data;
};


// =========================================
// MAIN IMAGE
// =========================================

const uploadMainImage = async (id, image) => {
    const formData = new FormData();
    formData.append("image", image);

    const response = await apiService.post(
        `/admin/products/${id}/main-image`,
        formData
    );

    return response.data;
};


const deleteMainImage = async (id) => {
    const response = await apiService.delete(
        `/admin/products/${id}/main-image`
    );

    return response.data;
};


// =========================================
// SECOND IMAGE
// =========================================

const uploadSecondImage = async (id, image) => {
    const formData = new FormData();
    formData.append("image", image);

    const response = await apiService.post(
        `/admin/products/${id}/second-image`,
        formData
    );

    return response.data;
};


const deleteSecondImage = async (id) => {
    const response = await apiService.delete(
        `/admin/products/${id}/second-image`
    );

    return response.data;
};


// =========================================
// THIRD IMAGE
// =========================================

const uploadThirdImage = async (id, image) => {
    const formData = new FormData();
    formData.append("image", image);

    const response = await apiService.post(
        `/admin/products/${id}/third-image`,
        formData
    );

    return response.data;
};


const deleteThirdImage = async (id) => {
    const response = await apiService.delete(
        `/admin/products/${id}/third-image`
    );

    return response.data;
};


// =========================================
// CUSTOMER - GET PRODUCTS
// =========================================

const getCustomerProducts = async (page = 0, size = 5) => {
    const response = await apiService.get("/public/products", {
        params: { page, size },
    });

    return response.data;
};


// =========================================
// CUSTOMER - GET PRODUCTS BY CATEGORY
// =========================================

const getCustomerProductsByCategory = async (
    categoryId,
    page = 0,
    size = 5
) => {
    const response = await apiService.get(
        `/public/products/category/${categoryId}`,
        {
            params: { page, size },
        }
    );

    return response.data;
};


// =========================================
// EXPORT ALL METHODS
// =========================================

export default {
    getAllProducts,
    getProductsByCategory,
    getActiveProducts,
    getProductsByStatus,
    getProductById,
    createProduct,
    updateProduct,

    uploadMainImage,
    deleteMainImage,

    uploadSecondImage,
    deleteSecondImage,

    uploadThirdImage,
    deleteThirdImage,

    getCustomerProducts,
    getCustomerProductsByCategory,
};
