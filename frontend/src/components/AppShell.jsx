import {
    Bell,
    Building2,
    ChevronDown,
    ClipboardList,
    FileText,
    LayoutDashboard,
    LogOut,
    Menu,
    Package,
    Search,
    ShoppingCart,
    Store,
    User,
    Users,
    X,
} from "lucide-react";

import {
    NavLink,
    useLocation,
    useNavigate,
} from "react-router-dom";

import {
    useEffect,
    useMemo,
    useState,
} from "react";

import CartBadge from "./CartBadge";


function getStoredUser() {

    try {

        return JSON.parse(
            localStorage.getItem(
                "bizconnectUser"
            ) || "null"
        );

    } catch {

        return null;

    }

}


export default function AppShell({
                                     children,
                                     title,
                                     subtitle,
                                     actions,
                                 }) {

    const navigate = useNavigate();
    const location = useLocation();

    const [sidebarOpen, setSidebarOpen] =
        useState(false);

    const [profileOpen, setProfileOpen] =
        useState(false);


    const user = useMemo(
        () => getStoredUser(),
        []
    );


    const role =
        user?.role || "RETAILER";


    // =========================================================
    // ROLE-BASED NAVIGATION
    // =========================================================

    const navigation = {

        RETAILER: [

            {
                label: "Dashboard",
                path: "/dashboard",
                icon: LayoutDashboard,
            },

            {
                label: "Products",
                path: "/products",
                icon: Package,
            },

            {
                label: "Suppliers",
                path: "/suppliers",
                icon: Store,
            },

            {
                label: "Cart",
                path: "/cart",
                icon: ShoppingCart,
                badge: true,
            },

            {
                label: "My Orders",
                path: "/orders",
                icon: ClipboardList,
            },

            {
                label: "Notifications",
                path: "/notifications",
                icon: Bell,
            },

            {
                label: "My Profile",
                path: "/profile",
                icon: User,
            },

        ],


        WHOLESALER: [

            {
                label: "Dashboard",
                path: "/wholesaler/dashboard",
                icon: LayoutDashboard,
            },

            // IMPORTANT
            {
                label: "Products",
                path: "/wholesaler/products",
                icon: Package,
            },

            {
                label: "Incoming Orders",
                path: "/wholesaler/orders",
                icon: ClipboardList,
            },

            {
                label: "Documents",
                path: "/wholesaler/documents",
                icon: FileText,
            },

            {
                label: "Notifications",
                path: "/wholesaler/notifications",
                icon: Bell,
            },

            {
                label: "My Profile",
                path: "/wholesaler/profile",
                icon: User,
            },

        ],


        ADMIN: [

            {
                label: "Dashboard",
                path: "/admin/dashboard",
                icon: LayoutDashboard,
            },

            {
                label: "Users",
                path: "/admin/users",
                icon: Users,
            },

            {
                label: "Verification",
                path: "/admin/verification",
                icon: FileText,
            },

            {
                label: "Notifications",
                path: "/admin/notifications",
                icon: Bell,
            },

            {
                label: "My Profile",
                path: "/admin/profile",
                icon: User,
            },

        ],

    };


    const navItems =
        navigation[role] ||
        navigation.RETAILER;


    // =========================================================
    // CLOSE MOBILE SIDEBAR
    // =========================================================

    useEffect(() => {

        setSidebarOpen(false);

    }, [location.pathname]);


    // =========================================================
    // LOGOUT
    // =========================================================

    const handleLogout = () => {

        localStorage.removeItem(
            "bizconnectUser"
        );

        localStorage.removeItem(
            "bizconnectToken"
        );

        setProfileOpen(false);

        navigate(
            "/login",
            {
                replace: true,
            }
        );

    };


    // =========================================================
    // DISPLAY NAME
    // =========================================================

    const displayName =
        user?.businessName ||
        user?.name ||
        "Business User";


    const initials =
        displayName
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map(
                (part) =>
                    part.charAt(0).toUpperCase()
            )
            .join("") ||
        "BC";


    return (

        <div className="app-shell">

            {/* =================================================
                MOBILE OVERLAY
            ================================================== */}

            {sidebarOpen && (

                <div
                    className="sidebar-overlay"
                    onClick={() =>
                        setSidebarOpen(false)
                    }
                />

            )}


            {/* =================================================
                SIDEBAR
            ================================================== */}

            <aside
                className={`app-sidebar ${
                    sidebarOpen
                        ? "sidebar-open"
                        : ""
                }`}
            >

                {/* BRAND */}

                <div className="sidebar-brand">

                    <div className="sidebar-brand-icon">

                        <Building2
                            size={20}
                            strokeWidth={1.8}
                        />

                    </div>

                    <div>

                        <div className="sidebar-brand-name">
                            BizConnect
                        </div>

                        <div className="sidebar-brand-subtitle">
                            B2B Marketplace
                        </div>

                    </div>


                    <button
                        className="mobile-sidebar-close"
                        onClick={() =>
                            setSidebarOpen(false)
                        }
                    >

                        <X size={18} />

                    </button>

                </div>


                {/* ROLE */}

                <div className="sidebar-role">

                    <span>
                        {role === "WHOLESALER"
                            ? "WHOLESALER"
                            : role === "ADMIN"
                                ? "ADMIN"
                                : "RETAILER"}
                    </span>

                </div>


                {/* NAVIGATION */}

                <nav className="sidebar-nav">

                    {navItems.map(
                        ({
                             label,
                             path,
                             icon: Icon,
                             badge,
                         }) => (

                            <NavLink
                                key={path}
                                to={path}
                                className={({
                                                isActive,
                                            }) =>
                                    `sidebar-nav-item ${
                                        isActive
                                            ? "active"
                                            : ""
                                    }`
                                }
                            >

                                <Icon
                                    size={18}
                                    strokeWidth={1.8}
                                />

                                <span>
                                    {label}
                                </span>

                                {badge && (
                                    <CartBadge />
                                )}

                            </NavLink>

                        )
                    )}

                </nav>


                {/* SIDEBAR FOOTER */}

                <div className="sidebar-footer">

                    <button
                        className="sidebar-logout"
                        onClick={handleLogout}
                    >

                        <LogOut
                            size={17}
                        />

                        <span>
                            Logout
                        </span>

                    </button>

                </div>

            </aside>


            {/* =================================================
                MAIN
            ================================================== */}

            <div className="app-main">

                {/* =================================================
                    TOPBAR
                ================================================== */}

                <header className="app-topbar">

                    <div className="topbar-left">

                        <button
                            className="mobile-menu-button"
                            onClick={() =>
                                setSidebarOpen(true)
                            }
                        >

                            <Menu size={19} />

                        </button>


                        <div className="topbar-context">

                            <span>
                                {role === "WHOLESALER"
                                    ? "Wholesaler Portal"
                                    : role === "ADMIN"
                                        ? "Administration"
                                        : "Retailer Portal"}
                            </span>

                        </div>

                    </div>


                    <div className="topbar-right">

                        {/* SEARCH */}

                        <button
                            className="topbar-icon-button"
                            aria-label="Search"
                        >

                            <Search size={17} />

                        </button>


                        {/* NOTIFICATIONS */}

                        <button
                            className="topbar-icon-button"
                            aria-label="Notifications"
                            onClick={() => {

                                if (
                                    role ===
                                    "WHOLESALER"
                                ) {

                                    navigate(
                                        "/wholesaler/notifications"
                                    );

                                } else if (
                                    role ===
                                    "ADMIN"
                                ) {

                                    navigate(
                                        "/admin/notifications"
                                    );

                                } else {

                                    navigate(
                                        "/notifications"
                                    );

                                }

                            }}
                        >

                            <Bell size={17} />

                        </button>


                        {/* PROFILE */}

                        <div className="topbar-profile-wrapper">

                            <button
                                className="topbar-profile"
                                onClick={() =>
                                    setProfileOpen(
                                        (value) =>
                                            !value
                                    )
                                }
                            >

                                <div className="topbar-avatar">
                                    {initials}
                                </div>

                                <div className="topbar-user">

                                    <strong>
                                        {displayName}
                                    </strong>

                                    <span>
                                        {role}
                                    </span>

                                </div>

                                <ChevronDown
                                    size={15}
                                />

                            </button>


                            {profileOpen && (

                                <div className="profile-dropdown">

                                    <div className="profile-dropdown-header">

                                        <div className="topbar-avatar">
                                            {initials}
                                        </div>

                                        <div>

                                            <strong>
                                                {displayName}
                                            </strong>

                                            <span>
                                                {user?.email}
                                            </span>

                                        </div>

                                    </div>


                                    <div className="profile-dropdown-divider" />


                                    <button
                                        onClick={() => {

                                            setProfileOpen(
                                                false
                                            );

                                            if (
                                                role ===
                                                "WHOLESALER"
                                            ) {

                                                navigate(
                                                    "/wholesaler/profile"
                                                );

                                            } else if (
                                                role ===
                                                "ADMIN"
                                            ) {

                                                navigate(
                                                    "/admin/profile"
                                                );

                                            } else {

                                                navigate(
                                                    "/profile"
                                                );

                                            }

                                        }}
                                    >

                                        <User
                                            size={16}
                                        />

                                        My Profile

                                    </button>


                                    <button
                                        onClick={
                                            handleLogout
                                        }
                                    >

                                        <LogOut
                                            size={16}
                                        />

                                        Logout

                                    </button>

                                </div>

                            )}

                        </div>

                    </div>

                </header>


                {/* =================================================
                    PAGE CONTENT
                ================================================== */}

                <main className="app-content">

                    <div className="app-content-header">

                        <div>

                            {title && (
                                <h1>
                                    {title}
                                </h1>
                            )}

                            {subtitle && (
                                <p>
                                    {subtitle}
                                </p>
                            )}

                        </div>


                        {actions && (
                            <div className="app-content-actions">
                                {actions}
                            </div>
                        )}

                    </div>


                    {children}

                </main>

            </div>

        </div>

    );
}