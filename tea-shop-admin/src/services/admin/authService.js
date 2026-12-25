
import axios from "axios";

const API_URL = `${import.meta.env.VITE_API_BASE_URL}/auth`;

const loginWithPassword = async (email, password) => {
    const response = await axios.post(`${API_URL}/login`, {
        email,
        password,
    });

    return response.data;
};

const loginWithPin = async (phoneNumber, pinNumber) => {
    const response = await axios.post(`${API_URL}/pin-auth`, {
        phone: phoneNumber,
        pin: pinNumber,
    });

    return response.data;
};

const authService = {
    loginWithPassword,
    loginWithPin,
};

export default authService;
