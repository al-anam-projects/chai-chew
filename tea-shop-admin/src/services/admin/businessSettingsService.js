
import apiService from "../apiService";

const API_URL = "/admin/business-settings";

const getBusinessSettings = async () => {
    const response = await apiService.get(API_URL);
    return response.data;
};

const createBusinessSettings = async (data) => {
    const response = await apiService.post(API_URL, data);
    return response.data;
};

const updateBusinessSettings = async (data) => {
    const response = await apiService.put(API_URL, data);
    return response.data;
};

// Upload business logo
const uploadBusinessLogo = async (image) => {
    const formData = new FormData();
    formData.append("image", image);

    const response = await apiService.post(
        `${API_URL}/logo`,
        formData,
        {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        }
    );

    return response.data;
};

// Delete business logo
const deleteBusinessLogo = async () => {
    const response = await apiService.delete(`${API_URL}/logo`);
    return response.data;
};

const businessSettingsService = {
    getBusinessSettings,
    createBusinessSettings,
    updateBusinessSettings,
    uploadBusinessLogo,
    deleteBusinessLogo,
};

export default businessSettingsService;
