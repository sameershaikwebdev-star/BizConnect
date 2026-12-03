import {
    Navigate,
    Outlet,
    useLocation,
} from "react-router-dom";


export default function ProtectedRoute({
                                           allowedRoles = [],
                                       }) {

    const location = useLocation();

    const storedUser =
        localStorage.getItem(
            "bizconnectUser"
        );


    // =========================================================
    // NO USER
    // =========================================================

    if (!storedUser) {

        return (
            <Navigate
                to="/login"
                replace
                state={{
                    from: location.pathname,
                }}
            />
        );

    }


    // =========================================================
    // PARSE USER
    // =========================================================

    let user;

    try {

        user = JSON.parse(
            storedUser
        );

    } catch {

        localStorage.removeItem(
            "bizconnectUser"
        );

        localStorage.removeItem(
            "bizconnectToken"
        );

        return (
            <Navigate
                to="/login"
                replace
                state={{
                    from: location.pathname,
                }}
            />
        );

    }


    // =========================================================
    // INVALID USER
    // =========================================================

    if (
        !user?.id ||
        !user?.role
    ) {

        localStorage.removeItem(
            "bizconnectUser"
        );

        localStorage.removeItem(
            "bizconnectToken"
        );

        return (
            <Navigate
                to="/login"
                replace
                state={{
                    from: location.pathname,
                }}
            />
        );

    }


    // =========================================================
    // ROLE CHECK
    // =========================================================

    if (
        allowedRoles.length > 0 &&
        !allowedRoles.includes(user.role)
    ) {

        if (user.role === "WHOLESALER") {

            return (
                <Navigate
                    to="/wholesaler/dashboard"
                    replace
                />
            );

        }


        if (user.role === "ADMIN") {

            return (
                <Navigate
                    to="/admin"
                    replace
                />
            );

        }


        return (
            <Navigate
                to="/dashboard"
                replace
            />
        );

    }


    // =========================================================
    // AUTHORIZED
    // =========================================================

    return <Outlet />;
}