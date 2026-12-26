
import apiService from "../apiService";

const getAllCategories = async (page = 0, keyword = "") => {
    const response = await apiService.get("/admin/categories", {
        params: {
            page,
            keyword: keyword.trim() || undefined,
        },
    });

    return response.data;
};

const getCategoryById = async (id) => {
    const response = await apiService.get(`/admin/categories/${id}`);
    return response.data;
};

const createCategory = async (categoryData) => {
    const response = await apiService.post(
        "/admin/categories",
        categoryData
    );

    return response.data;
};

const updateCategory = async (id, categoryData) => {
    const response = await apiService.put(
        `/admin/categories/${id}`,
        categoryData
    );

    return response.data;
};

const uploadCategoryImage = async (id, image) => {
    const formData = new FormData();
    formData.append("image", image);

    const response = await apiService.post(
        `/admin/categories/${id}/image`,
        formData
    );

    return response.data;
};

const deleteCategoryImage = async (id) => {
    const response = await apiService.delete(
        `/admin/categories/${id}/image`
    );

    return response.data;
};

const updateCategoryStatus = async (id, active) => {
    const response = await apiService.patch(
        `/admin/categories/${id}/status`,
        null,
        {
            params: { active },
        }
    );

    return response.data;
};

const getPublicCategories = async () => {
    const response = await apiService.get("/public/categories");
    return response.data;
};

export default {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    uploadCategoryImage,
    deleteCategoryImage,
    updateCategoryStatus,
    getPublicCategories,
};
