
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from "react-router-dom";

// =========================================
// ADMIN LAYOUT
// =========================================

import AdminLayout from "./component/admin/layout/AdminLayout";

// =========================================
// ADMIN AUTH
// =========================================

import Login from "./pages/admin/auth/Login";

// =========================================
// ADMIN DASHBOARD
// =========================================

import Dashboard from "./pages/admin/dashboard/Dashboard";

// =========================================
// ADMIN SETTINGS
// =========================================

import BusinessSettings from "./pages/admin/BusinessSettings/BusinessSettings";
import UserManagement from "./pages/admin/UserMangement/UserManagement";

// =========================================
// ADMIN MENU MANAGEMENT
// =========================================

import CategoryManagement from "./pages/admin/Category/Category";
import ProductManagement from "./pages/admin/Product/Product";

// =========================================
// ADMIN CUSTOMER MANAGEMENT
// =========================================

import CustomerManagement from "./pages/admin/customerManagement/customerManagement";

// =========================================
// ADMIN ORDER MANAGEMENT
// =========================================

import AllOrders from "./pages/admin/orders/allorders";
import CreateOrder from "./pages/admin/orders/createorder";

// =========================================
// CUSTOMER WELCOME / AUTH
// =========================================

import Welcome from "./pages/user/welcome/welcome";
import CustomerLogin from "./pages/user/login/login";

// =========================================
// CUSTOMER LAYOUT / PAGES
// =========================================

import CustomerLayout from "./component/user/layout/customerLayout";
import Home from "./pages/user/home/home";
import Menu from "./pages/user/menu/menu";
import Cart from "./pages/user/cart/cart";
import Account from "./pages/user/account/myaccount";

// =========================================
// APP
// =========================================

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* DEFAULT PAGE */}

                <Route
                    path="/"
                    element={<Navigate to="/admin/login" replace />}
                />

                {/* ADMIN LOGIN */}

                <Route
                    path="/admin/login"
                    element={<Login />}
                />

                {/* ADMIN PAGES */}

                <Route
                    path="/admin"
                    element={<AdminLayout />}
                >
                    <Route
                        index
                        element={<Navigate to="/admin/dashboard" replace />}
                    />

                    {/* DASHBOARD */}

                    <Route
                        path="dashboard"
                        element={<Dashboard />}
                    />

                    {/* ORDER MANAGEMENT */}

                    <Route
                        path="orders"
                        element={<AllOrders />}
                    />

                    <Route
                        path="orders/create"
                        element={<CreateOrder />}
                    />

                    {/* BUSINESS SETTINGS */}

                    <Route
                        path="business-settings"
                        element={<BusinessSettings />}
                    />

                    {/* USER MANAGEMENT */}

                    <Route
                        path="users"
                        element={<UserManagement />}
                    />

                    {/* MENU MANAGEMENT */}

                    <Route
                        path="categories"
                        element={<CategoryManagement />}
                    />

                    <Route
                        path="products"
                        element={<ProductManagement />}
                    />

                    {/* CUSTOMER MANAGEMENT */}

                    <Route
                        path="customers"
                        element={<CustomerManagement />}
                    />

                    <Route
                        path="customers/order-history"
                        element={
                            <div style={{ padding: "30px" }}>
                                Customer Order History page is coming next.
                            </div>
                        }
                    />

                </Route>

                {/* CUSTOMER WELCOME */}

                <Route
                    path="/customer"
                    element={<Welcome />}
                />

                {/* CUSTOMER LOGIN */}

                <Route
                    path="/customer/login"
                    element={<CustomerLogin />}
                />

                {/* CUSTOMER PAGES */}

                <Route element={<CustomerLayout />}>

                    <Route
                        path="/customer/home"
                        element={<Home />}
                    />

                    <Route
                        path="/customer/menu"
                        element={<Menu />}
                    />

                    <Route
                        path="/customer/cart"
                        element={<Cart />}
                    />

                    {/* MY ACCOUNT */}

                    <Route
                        path="/customer/account"
                        element={<Account />}
                    />

                    {/* CUSTOMER ORDERS */}

                    <Route
                        path="/customer/orders"
                        element={
                            <div style={{ padding: "30px" }}>
                                My Orders page coming next.
                            </div>
                        }
                    />

                    {/* CURRENT ORDER TRACKING */}

                    <Route
                        path="/customer/orders/current"
                        element={
                            <div style={{ padding: "30px" }}>
                                Order Tracking page coming next.
                            </div>
                        }
                    />

                    {/* CUSTOMER ORDER HISTORY */}

                    <Route
                        path="/customer/history"
                        element={
                            <div style={{ padding: "30px" }}>
                                Order History page coming next.
                            </div>
                        }
                    />

                    {/* CUSTOMER SPENDING */}

                    <Route
                        path="/customer/spending"
                        element={
                            <div style={{ padding: "30px" }}>
                                Amount Spent page coming next.
                            </div>
                        }
                    />

                    {/* CUSTOMER REORDER */}

                    <Route
                        path="/customer/reorder"
                        element={
                            <div style={{ padding: "30px" }}>
                                Reorder page coming next.
                            </div>
                        }
                    />

                </Route>

                {/* UNKNOWN URL */}

                <Route
                    path="*"
                    element={<Navigate to="/admin/login" replace />}
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
