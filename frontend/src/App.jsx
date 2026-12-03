import { Navigate, Route, Routes } from "react-router-dom";

// =========================================================
// AUTH
// =========================================================
import Login from "./pages/Login";
import Register from "./pages/Register";

// =========================================================
// COMMON / RETAILER
// =========================================================
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import MyOrders from "./pages/MyOrders";
import IncomingOrders from "./pages/IncomingOrders";
import OrderDetails from "./pages/OrderDetails";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import Suppliers from "./pages/Suppliers";
import SupplierDetails from "./pages/SupplierDetails";

// =========================================================
// WHOLESALER
// =========================================================
import WholesalerProducts from "./pages/WholesalerProducts";
import WholesalerDocuments from "./pages/WholesalerDocuments";

// =========================================================
// ADMIN
// =========================================================
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminVerification from "./pages/AdminVerification";

// =========================================================
// ROUTE PROTECTION
// =========================================================
import ProtectedRoute from "./components/ProtectedRoute";


function App() {
    return (
        <Routes>

            {/* =====================================================
                PUBLIC ROUTES
            ====================================================== */}

            <Route
                path="/"
                element={
                    <Navigate
                        to="/login"
                        replace
                    />
                }
            />

            <Route
                path="/login"
                element={<Login />}
            />

            <Route
                path="/register"
                element={<Register />}
            />


            {/* =====================================================
                RETAILER ROUTES
            ====================================================== */}

            <Route
                element={
                    <ProtectedRoute
                        allowedRoles={["RETAILER"]}
                    />
                }
            >

                <Route
                    path="/dashboard"
                    element={<Dashboard />}
                />

                <Route
                    path="/products"
                    element={<Products />}
                />

                <Route
                    path="/products/:id"
                    element={<ProductDetails />}
                />

                <Route
                    path="/suppliers"
                    element={<Suppliers />}
                />

                <Route
                    path="/suppliers/:id"
                    element={<SupplierDetails />}
                />

                <Route
                    path="/cart"
                    element={<Cart />}
                />

                <Route
                    path="/orders"
                    element={<MyOrders />}
                />

                <Route
                    path="/orders/:id"
                    element={<OrderDetails />}
                />

                <Route
                    path="/profile"
                    element={<Profile />}
                />

                <Route
                    path="/notifications"
                    element={<Notifications />}
                />

            </Route>


            {/* =====================================================
                WHOLESALER ROUTES
            ====================================================== */}

            <Route
                element={
                    <ProtectedRoute
                        allowedRoles={["WHOLESALER"]}
                    />
                }
            >

                {/* Dashboard */}
                <Route
                    path="/wholesaler/dashboard"
                    element={<Dashboard />}
                />

                {/* IMPORTANT:
                    This is the missing route.
                */}
                <Route
                    path="/wholesaler/products"
                    element={<WholesalerProducts />}
                />

                {/* Incoming orders */}
                <Route
                    path="/wholesaler/orders"
                    element={<IncomingOrders />}
                />

                <Route
                    path="/wholesaler/orders/:id"
                    element={<OrderDetails />}
                />

                {/* Documents */}
                <Route
                    path="/wholesaler/documents"
                    element={<WholesalerDocuments />}
                />

                {/* Profile */}
                <Route
                    path="/wholesaler/profile"
                    element={<Profile />}
                />

                {/* Notifications */}
                <Route
                    path="/wholesaler/notifications"
                    element={<Notifications />}
                />

            </Route>


            {/* =====================================================
                ADMIN ROUTES
            ====================================================== */}

            <Route
                element={
                    <ProtectedRoute
                        allowedRoles={["ADMIN"]}
                    />
                }
            >

                <Route
                    path="/admin"
                    element={<AdminDashboard />}
                />

                <Route
                    path="/admin/dashboard"
                    element={<AdminDashboard />}
                />

                <Route
                    path="/admin/users"
                    element={<AdminUsers />}
                />

                <Route
                    path="/admin/verification"
                    element={<AdminVerification />}
                />

                <Route
                    path="/admin/profile"
                    element={<Profile />}
                />

                <Route
                    path="/admin/notifications"
                    element={<Notifications />}
                />

            </Route>


            {/* =====================================================
                FALLBACK
            ====================================================== */}

            <Route
                path="*"
                element={
                    <Navigate
                        to="/login"
                        replace
                    />
                }
            />

        </Routes>
    );
}

export default App;