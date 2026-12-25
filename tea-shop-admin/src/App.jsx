
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Admin components
import AdminLayout from "./component/admin/layout/AdminLayout";

// Admin pages
import Login from "./pages/admin/auth/Login";
import Dashboard from "./pages/admin/dashboard/Dashboard";
import BusinessSettings from "./pages/admin/BusinessSettings/BusinessSettings";

// User layout
// import UserLayout from "./component/user/layout/UserLayout";

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Default page */}
                <Route
                    path="/"
                    element={<Navigate to="/admin/login" replace />}
                />

                {/* Admin login - outside AdminLayout */}
                <Route
                    path="/admin/login"
                    element={<Login />}
                />

                {/* Admin pages - shared AdminLayout */}
                <Route
                    path="/admin"
                    element={<AdminLayout />}
                >

                    {/* Default admin page */}
                    <Route
                        index
                        element={
                            <Navigate
                                to="/admin/dashboard"
                                replace
                            />
                        }
                    />

                    {/* Dashboard */}
                    <Route
                        path="dashboard"
                        element={<Dashboard />}
                    />

                    {/* Business Settings */}
                    <Route
                        path="business-settings"
                        element={<BusinessSettings />}
                    />

                    {/* Future admin pages */}

                    {/* 
                    <Route path="categories" element={<Categories />} />
                    <Route path="products" element={<Products />} />
                    <Route path="orders" element={<Orders />} />
                    <Route path="customers" element={<Customers />} />
                    <Route path="users" element={<Users />} />
                    */}

                </Route>

                {/* Customer/User pages - separate layout */}
                {/*
                <Route path="/shop" element={<UserLayout />}>
                    <Route index element={<Home />} />
                    <Route path="menu" element={<Menu />} />
                    <Route path="cart" element={<Cart />} />
                    <Route path="checkout" element={<Checkout />} />
                </Route>
                */}

                {/* Unknown URL */}
                <Route
                    path="*"
                    element={<Navigate to="/admin/login" replace />}
                />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
