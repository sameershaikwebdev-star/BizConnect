import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    ArrowRight,
    Building2,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    ShieldCheck,
    Store,
    Users,
} from "lucide-react";

import api from "../services/api";

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (event) => {
        const { name, value } = event.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));

        if (error) {
            setError("");
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");

        const email = formData.email.trim();
        const password = formData.password;

        if (!email) {
            setError("Please enter your email.");
            return;
        }

        if (!password) {
            setError("Please enter your password.");
            return;
        }

        try {
            setLoading(true);

            const response = await api.post("/auth/login", {
                email,
                password,
            });

            const user = response.data;

            // ------------------------------------------------------
            // Make sure backend actually returned a JWT
            // ------------------------------------------------------

            if (!user?.token) {
                throw new Error(
                    "Login succeeded but no authentication token was returned."
                );
            }

            // ------------------------------------------------------
            // Store user information for frontend UI / routing
            // ------------------------------------------------------

            localStorage.setItem(
                "bizconnectUser",
                JSON.stringify(user)
            );

            // ------------------------------------------------------
            // Store JWT for backend authentication
            // ------------------------------------------------------

            localStorage.setItem(
                "bizconnectToken",
                user.token
            );

            // ------------------------------------------------------
            // Redirect according to role
            // ------------------------------------------------------

            const requestedPath = location.state?.from;

            if (user.role === "ADMIN") {
                navigate("/admin", { replace: true });
                return;
            }

            if (user.role === "WHOLESALER") {
                navigate(
                    requestedPath?.startsWith("/wholesaler")
                        ? requestedPath
                        : "/wholesaler/dashboard",
                    { replace: true }
                );
                return;
            }

            navigate(
                requestedPath && !requestedPath.startsWith("/wholesaler")
                    ? requestedPath
                    : "/dashboard",
                { replace: true }
            );
        } catch (err) {
            console.error("Login error:", err);

            const message =
                err.response?.data?.message ||
                err.response?.data?.error ||
                err.message ||
                "Invalid email or password.";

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
                {/* ==================================================
            BRAND / LEFT PANEL
        ================================================== */}

                <section className="login-brand-panel">
                    <div className="login-brand">
                        <div className="login-brand-icon">
                            <Building2 size={22} strokeWidth={1.8} />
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
                            TRUSTED BUSINESS NETWORK
                        </div>

                        <h1>
                            Connect.
                            <br />
                            Trade.
                            <br />
                            <span>Grow.</span>
                        </h1>

                        <p>
                            Connect retailers and wholesalers through a
                            trusted B2B marketplace built for efficient
                            business trade.
                        </p>

                        <div className="login-feature-list">
                            <div className="login-feature-item">
                                <div className="login-feature-icon">
                                    <Store size={17} />
                                </div>

                                <div>
                                    <strong>Verified Businesses</strong>
                                    <span>
                    Connect with legitimate suppliers and
                    retailers.
                  </span>
                                </div>
                            </div>

                            <div className="login-feature-item">
                                <div className="login-feature-icon">
                                    <Users size={17} />
                                </div>

                                <div>
                                    <strong>Business-to-Business</strong>
                                    <span>
                    Simplify wholesale purchasing and selling.
                  </span>
                                </div>
                            </div>

                            <div className="login-feature-item">
                                <div className="login-feature-icon">
                                    <ShieldCheck size={17} />
                                </div>

                                <div>
                                    <strong>Role-Based Access</strong>
                                    <span>
                    Retailer, wholesaler and admin workflows.
                  </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="login-brand-footer">
                        Trusted. Verified. Connected.
                    </div>
                </section>

                {/* ==================================================
            LOGIN FORM
        ================================================== */}

                <section className="login-form-panel">
                    <div className="login-card">
                        <div className="login-card-header">
                            <div className="login-card-icon">
                                <LockKeyhole size={20} />
                            </div>

                            <div>
                                <h2>Welcome Back</h2>

                                <p>
                                    Sign in to continue to your account
                                </p>
                            </div>
                        </div>

                        {error && (
                            <div className="login-error">
                                <span>{error}</span>
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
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

                            {/* PASSWORD */}

                            <div className="login-field">
                                <div className="login-label-row">
                                    <label htmlFor="password">
                                        Password
                                    </label>
                                </div>

                                <div className="login-input-wrapper">
                                    <LockKeyhole size={17} />

                                    <input
                                        id="password"
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter your password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        autoComplete="current-password"
                                        disabled={loading}
                                    />

                                    <button
                                        type="button"
                                        className="login-password-toggle"
                                        onClick={() =>
                                            setShowPassword((previous) => !previous)
                                        }
                                        disabled={loading}
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                    >
                                        {showPassword ? (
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
                                        Signing In...
                                    </>
                                ) : (
                                    <>
                                        Sign In
                                        <ArrowRight size={17} />
                                    </>
                                )}
                            </button>
                        </form>

                        {/* REGISTER */}

                        <div className="login-register">
                            <span>Don't have an account?</span>

                            <Link to="/register">
                                Create an account
                            </Link>
                        </div>

                        <div className="login-security-note">
                            <ShieldCheck size={14} />

                            <span>
                Your business account is protected with
                secure authentication.
              </span>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}