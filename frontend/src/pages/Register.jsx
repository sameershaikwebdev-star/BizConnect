import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowRight,
    Building2,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    MapPin,
    ShieldCheck,
    Store,
    User,
    Users,
} from "lucide-react";

import api from "../services/api";

export default function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "RETAILER",
        businessName: "",
        location: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
        setSuccess("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");
        setSuccess("");

        const name = formData.name.trim();
        const email = formData.email.trim();
        const password = formData.password;
        const confirmPassword =
            formData.confirmPassword;
        const businessName =
            formData.businessName.trim();
        const location =
            formData.location.trim();

        if (!name) {
            setError("Please enter your name.");
            return;
        }

        if (!email) {
            setError("Please enter your email.");
            return;
        }

        if (!password) {
            setError("Please enter a password.");
            return;
        }

        if (password.length < 6) {
            setError(
                "Password must contain at least 6 characters."
            );
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (!businessName) {
            setError(
                "Please enter your business name."
            );
            return;
        }

        if (!location) {
            setError("Please enter your location.");
            return;
        }

        try {
            setLoading(true);

            const response = await api.post(
                "/auth/register",
                {
                    name,
                    email,
                    password,
                    role: formData.role,
                    businessName,
                    location,
                }
            );

            const user = response.data;

            // Backend now returns JWT during registration.
            if (!user?.token) {
                throw new Error(
                    "Registration succeeded but no authentication token was returned."
                );
            }

            // Store user
            localStorage.setItem(
                "bizconnectUser",
                JSON.stringify(user)
            );

            // Store JWT
            localStorage.setItem(
                "bizconnectToken",
                user.token
            );

            setSuccess(
                "Registration successful. Redirecting..."
            );

            // Redirect according to selected role
            setTimeout(() => {
                if (user.role === "WHOLESALER") {
                    navigate(
                        "/wholesaler/dashboard",
                        { replace: true }
                    );
                } else if (user.role === "ADMIN") {
                    navigate(
                        "/admin",
                        { replace: true }
                    );
                } else {
                    navigate(
                        "/dashboard",
                        { replace: true }
                    );
                }
            }, 500);

        } catch (err) {
            console.error(
                "Registration error:",
                err
            );

            const message =
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.message ||
                "Registration failed.";

            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">

            <div className="login-background-shape login-shape-one" />
            <div className="login-background-shape login-shape-two" />

            <div className="login-wrapper">

                {/* =================================================
                    LEFT BRAND PANEL
                ================================================= */}

                <section className="login-brand-panel">

                    <div className="login-brand">

                        <div className="login-brand-icon">
                            <Building2
                                size={22}
                                strokeWidth={1.8}
                            />
                        </div>

                        <div>
                            <div className="login-brand-name">
                                BizConnect
                            </div>

                            <div className="login-brand-tagline">
                                B2B Wholesale Marketplace
                            </div>
                        </div>

                    </div>

                    <div className="login-brand-content">

                        <div className="login-eyebrow">
                            <ShieldCheck size={15} />
                            JOIN THE BUSINESS NETWORK
                        </div>

                        <h1>
                            Build.
                            <br />
                            Connect.
                            <br />
                            <span>Grow.</span>
                        </h1>

                        <p>
                            Create your BizConnect business
                            account and connect with retailers
                            and wholesalers.
                        </p>

                        <div className="login-feature-list">

                            <div className="login-feature-item">

                                <div className="login-feature-icon">
                                    <Store size={17} />
                                </div>

                                <div>
                                    <strong>
                                        For Retailers
                                    </strong>

                                    <span>
                                        Discover products and
                                        connect with wholesalers.
                                    </span>
                                </div>

                            </div>

                            <div className="login-feature-item">

                                <div className="login-feature-icon">
                                    <Building2 size={17} />
                                </div>

                                <div>
                                    <strong>
                                        For Wholesalers
                                    </strong>

                                    <span>
                                        List products and receive
                                        business orders.
                                    </span>
                                </div>

                            </div>

                            <div className="login-feature-item">

                                <div className="login-feature-icon">
                                    <ShieldCheck size={17} />
                                </div>

                                <div>
                                    <strong>
                                        Secure Authentication
                                    </strong>

                                    <span>
                                        Your account is protected
                                        with secure authentication.
                                    </span>
                                </div>

                            </div>

                        </div>

                    </div>

                    <div className="login-brand-footer">
                        Trusted. Verified. Connected.
                    </div>

                </section>

                {/* =================================================
                    REGISTER FORM
                ================================================= */}

                <section className="login-form-panel">

                    <div className="login-card">

                        <div className="login-card-header">

                            <div className="login-card-icon">
                                <Users size={20} />
                            </div>

                            <div>
                                <h2>
                                    Create Account
                                </h2>

                                <p>
                                    Join BizConnect and start
                                    trading with businesses.
                                </p>
                            </div>

                        </div>

                        {error && (
                            <div className="login-error">
                                <span>
                                    {error}
                                </span>
                            </div>
                        )}

                        {success && (
                            <div
                                className="login-success"
                                style={{
                                    marginBottom: "16px",
                                }}
                            >
                                <span>
                                    {success}
                                </span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>

                            {/* NAME */}

                            <div className="login-field">

                                <label htmlFor="name">
                                    Full Name
                                </label>

                                <div className="login-input-wrapper">

                                    <User size={17} />

                                    <input
                                        id="name"
                                        name="name"
                                        type="text"
                                        placeholder="Your full name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        disabled={loading}
                                    />

                                </div>

                            </div>

                            {/* EMAIL */}

                            <div className="login-field">

                                <label htmlFor="email">
                                    Email Address
                                </label>

                                <div className="login-input-wrapper">

                                    <Mail size={17} />

                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        placeholder="you@business.com"
                                        value={formData.email}
                                        onChange={handleChange}
                                        autoComplete="email"
                                        disabled={loading}
                                    />

                                </div>

                            </div>

                            {/* BUSINESS */}

                            <div className="login-field">

                                <label htmlFor="businessName">
                                    Business Name
                                </label>

                                <div className="login-input-wrapper">

                                    <Building2 size={17} />

                                    <input
                                        id="businessName"
                                        name="businessName"
                                        type="text"
                                        placeholder="Your business name"
                                        value={
                                            formData.businessName
                                        }
                                        onChange={handleChange}
                                        disabled={loading}
                                    />

                                </div>

                            </div>

                            {/* LOCATION */}

                            <div className="login-field">

                                <label htmlFor="location">
                                    Location
                                </label>

                                <div className="login-input-wrapper">

                                    <MapPin size={17} />

                                    <input
                                        id="location"
                                        name="location"
                                        type="text"
                                        placeholder="City / Location"
                                        value={
                                            formData.location
                                        }
                                        onChange={handleChange}
                                        disabled={loading}
                                    />

                                </div>

                            </div>

                            {/* ROLE */}

                            <div className="login-field">

                                <label htmlFor="role">
                                    Account Type
                                </label>

                                <div className="login-input-wrapper">

                                    <Users size={17} />

                                    <select
                                        id="role"
                                        name="role"
                                        value={formData.role}
                                        onChange={handleChange}
                                        disabled={loading}
                                    >
                                        <option value="RETAILER">
                                            Retailer
                                        </option>

                                        <option value="WHOLESALER">
                                            Wholesaler
                                        </option>
                                    </select>

                                </div>

                            </div>

                            {/* PASSWORD */}

                            <div className="login-field">

                                <label htmlFor="password">
                                    Password
                                </label>

                                <div className="login-input-wrapper">

                                    <LockKeyhole size={17} />

                                    <input
                                        id="password"
                                        name="password"
                                        type={
                                            showPassword
                                                ? "text"
                                                : "password"
                                        }
                                        placeholder="Create a password"
                                        value={
                                            formData.password
                                        }
                                        onChange={handleChange}
                                        autoComplete="new-password"
                                        disabled={loading}
                                    />

                                    <button
                                        type="button"
                                        className="login-password-toggle"
                                        onClick={() =>
                                            setShowPassword(
                                                (previous) =>
                                                    !previous
                                            )
                                        }
                                        disabled={loading}
                                    >
                                        {showPassword ? (
                                            <EyeOff size={17} />
                                        ) : (
                                            <Eye size={17} />
                                        )}
                                    </button>

                                </div>

                            </div>

                            {/* CONFIRM PASSWORD */}

                            <div className="login-field">

                                <label htmlFor="confirmPassword">
                                    Confirm Password
                                </label>

                                <div className="login-input-wrapper">

                                    <LockKeyhole size={17} />

                                    <input
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        type={
                                            showConfirmPassword
                                                ? "text"
                                                : "password"
                                        }
                                        placeholder="Confirm your password"
                                        value={
                                            formData.confirmPassword
                                        }
                                        onChange={handleChange}
                                        autoComplete="new-password"
                                        disabled={loading}
                                    />

                                    <button
                                        type="button"
                                        className="login-password-toggle"
                                        onClick={() =>
                                            setShowConfirmPassword(
                                                (previous) =>
                                                    !previous
                                            )
                                        }
                                        disabled={loading}
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff size={17} />
                                        ) : (
                                            <Eye size={17} />
                                        )}
                                    </button>

                                </div>

                            </div>

                            {/* SUBMIT */}

                            <button
                                type="submit"
                                className="login-submit-button"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <span className="login-spinner" />
                                        Creating Account...
                                    </>
                                ) : (
                                    <>
                                        Create Account
                                        <ArrowRight size={17} />
                                    </>
                                )}
                            </button>

                        </form>

                        {/* LOGIN */}

                        <div className="login-register">

                            <span>
                                Already have an account?
                            </span>

                            <Link to="/login">
                                Sign in
                            </Link>

                        </div>

                        <div className="login-security-note">

                            <ShieldCheck size={14} />

                            <span>
                                Your password is securely
                                protected during registration.
                            </span>

                        </div>

                    </div>

                </section>

            </div>

        </div>
    );
}