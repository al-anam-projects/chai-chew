
import apiService from "../apiService";

// ADD SUBADMIN
const registerSubAdmin = async (userData) => {
    const response = await apiService.post(
        "/admin/register",
        userData
    );

    return response.data;
};

// GET ALL USERS (ADMIN + SUBADMIN)
const getAllUsers = async () => {
    const response = await apiService.get(
        "/admin/users"
    );

    return response.data;
};

// GET USER DETAILS
const getUserById = async (userId) => {
    const response = await apiService.get(
        `/admin/users/${userId}`
    );

    return response.data;
};

// DELETE SUBADMIN
const deleteSubAdmin = async (userId) => {
    const response = await apiService.delete(
        `/admin/users/${userId}`
    );

    return response.data;
};

// ADMIN CHANGES OWN PASSWORD
const changeMyPassword = async (oldPassword, newPassword) => {
    const response = await apiService.put(
        "/admin/my-password",
        {
            oldPassword,
            newPassword
        }
    );

    return response.data;
};

// ADMIN CHANGES OWN PIN
const changeMyPin = async (oldPin, newPin) => {
    const response = await apiService.put(
        "/admin/my-pin",
        {
            oldPin,
            newPin
        }
    );

    return response.data;
};

// ADMIN CHANGES SUBADMIN PASSWORD
const changeSubAdminPassword = async (userId, newPassword) => {
    const response = await apiService.put(
        `/admin/users/${userId}/password`,
        {
            newPassword
        }
    );

    return response.data;
};

// ADMIN CHANGES SUBADMIN PIN
const changeSubAdminPin = async (userId, newPin) => {
    const response = await apiService.put(
        `/admin/users/${userId}/pin`,
        {
            newPin
        }
    );

    return response.data;
};

const userManagementService = {
    registerSubAdmin,
    getAllUsers,
    getUserById,
    deleteSubAdmin,
    changeMyPassword,
    changeMyPin,
    changeSubAdminPassword,
    changeSubAdminPin
};

export default userManagementService;
