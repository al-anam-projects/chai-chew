
import api from "../apiService";

// ADMIN - CREATE CUSTOMER
export const createCustomer = async (customerData) => {
    const response = await api.post(
        "/admin/customers",
        customerData
    );
    return response.data;
};

// ADMIN - GET ALL CUSTOMERS
export const getAllCustomers = async () => {
    const response = await api.get(
        "/admin/customers"
    );
    return response.data;
};

// ADMIN - GET CUSTOMER BY ID
export const getCustomerById = async (id) => {
    const response = await api.get(
        `/admin/customers/${id}`
    );
    return response.data;
};

// ADMIN - UPDATE CUSTOMER DETAILS
export const updateCustomer = async (id, customerData) => {
    const response = await api.put(
        `/admin/customers/${id}`,
        customerData
    );
    return response.data;
};

// ADMIN - RESET CUSTOMER PIN
export const resetCustomerPin = async (id, newPin) => {
    const response = await api.patch(
        `/admin/customers/${id}/reset-pin`,
        { newPin }
    );
    return response.data;
};

// ADMIN - ACTIVATE / DEACTIVATE CUSTOMER
export const updateCustomerStatus = async (id, active) => {
    const response = await api.patch(
        `/admin/customers/${id}/status`,
        null,
        {
            params: { active }
        }
    );
    return response.data;
};

// CUSTOMER - LOGIN
export const customerLogin = async (loginData) => {
    const response = await api.post(
        "/customer/auth/login",
        loginData
    );
    return response.data;
};

// CUSTOMER - GET OWN PROFILE
export const getMyCustomerProfile = async () => {
    const response = await api.get(
        "/customer/auth/me"
    );
    return response.data;
};
