
import apiService from "../apiService";

const orderService = {
    // ======================================
    // ADMIN ORDERS
    // ======================================

    getAllOrders: async (page = 0, size = 20, billNumber = "") => {
        const params = new URLSearchParams({
            page: String(page),
            size: String(size),
            sort: "createdAt,desc",
        });

        if (billNumber.trim()) {
            params.append("billNumber", billNumber.trim());
        }

        const response = await apiService.get(
            `/admin/orders?${params.toString()}`
        );

        return response.data;
    },

    getOrderById: async (orderId) => {
        const response = await apiService.get(
            `/admin/orders/${orderId}`
        );

        return response.data;
    },

    createAdminOrder: async (orderData) => {
        const response = await apiService.post(
            "/admin/orders",
            orderData
        );

        return response.data;
    },

    updateOrder: async (orderId, orderData) => {
        const response = await apiService.put(
            `/admin/orders/${orderId}`,
            orderData
        );

        return response.data;
    },

    updateOrderStatus: async (orderId, orderStatus) => {
        const response = await apiService.patch(
            `/admin/orders/${orderId}/status`,
            { orderStatus }
        );

        return response.data;
    },

    updatePaymentStatus: async (orderId, paymentStatus) => {
        const response = await apiService.patch(
            `/admin/orders/${orderId}/payment`,
            { paymentStatus }
        );

        return response.data;
    },

    updatePreparationEstimate: async (
        orderId,
        estimatedPreparationMinutes
    ) => {
        const response = await apiService.patch(
            `/admin/orders/${orderId}/estimate`,
            { estimatedPreparationMinutes }
        );

        return response.data;
    },

    refundOrder: async (orderId, refundData) => {
        const response = await apiService.patch(
            `/admin/orders/${orderId}/refund`,
            refundData
        );

        return response.data;
    },

    // ======================================
    // CUSTOMER - CREATE GUEST QR ORDER
    // POST /public/orders
    // ======================================

    createGuestOrder: async (orderData) => {
        const response = await apiService.post(
            "/public/orders",
            orderData
        );

        return response.data;
    },

    // ======================================
    // CUSTOMER - CREATE LOGGED-IN QR ORDER
    // POST /customer/orders
    // ======================================

    createCustomerOrder: async (orderData) => {
        const response = await apiService.post(
            "/customer/orders",
            orderData
        );

        return response.data;
    },

    // ======================================
    // GUEST - TRACK ORDER USING BILL NUMBER
    // GET /public/orders/{billNumber}
    // ======================================

    getGuestOrderByBillNumber: async (billNumber) => {
        const response = await apiService.get(
            `/public/orders/${encodeURIComponent(billNumber)}`
        );

        return response.data;
    },

    // ======================================
    // LOGGED-IN CUSTOMER - TRACK OWN ORDER
    // GET /customer/orders/{billNumber}
    // ======================================

    getCustomerOrderByBillNumber: async (billNumber) => {
        const response = await apiService.get(
            `/customer/orders/${encodeURIComponent(billNumber)}`
        );

        return response.data;
    },

    // ======================================
    // CUSTOMER - ORDER HISTORY
    // ======================================

    getCustomerOrders: async (page = 0, size = 20) => {
        const response = await apiService.get(
            `/customer/orders?page=${page}&size=${size}&sort=createdAt,desc`
        );

        return response.data;
    },

    // ======================================
    // CUSTOMER - CURRENT ORDERS
    // ======================================

    getCurrentOrders: async (page = 0, size = 20) => {
        const response = await apiService.get(
            `/customer/orders/current?page=${page}&size=${size}&sort=createdAt,desc`
        );

        return response.data;
    },
};

export default orderService;
