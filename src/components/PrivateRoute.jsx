import React from 'react'
import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom';

const PrivateRoute = ({ publicPage = false, adminOnly = false }) => {
    const { user } = useSelector((state) => state.auth);
    const isAdmin = user && user?.roles?.includes("ROLE_ADMIN");
    const isSeller = user && user?.roles?.includes("ROLE_SELLER");
    const location = useLocation();

    // login/register pages
    if (publicPage) {
        return user ? <Navigate to="/" /> : <Outlet />
    }

    // admin/seller only pages
    if (adminOnly) {
        if (!isAdmin && !isSeller) {
            return <Navigate to="/" replace />
        }
        if (isSeller && !isAdmin) {
            const sellerAllowedPaths = ["/admin/orders", "/admin/products"];
            const sellerAllowed = sellerAllowedPaths.some(path =>
                location.pathname.startsWith(path)
            );
            if (!sellerAllowed) {
                return <Navigate to="/" replace />
            }
        }
        return <Outlet />   // ✅ admin/seller gets through
    }

    // regular private pages — checkout, order-confirm
    // ANY logged in user can access
    return user ? <Outlet /> : <Navigate to="/login" />  // ✅ regular users work now
}
export default PrivateRoute