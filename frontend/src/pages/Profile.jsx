import {
    Building2,
    Mail,
    MapPin,
    Phone,
    ShieldCheck,
    User,
} from "lucide-react";
import AppShell from "../components/AppShell";

function getUser() {
    try {
        return JSON.parse(localStorage.getItem("bizconnectUser") || "null");
    } catch {
        return null;
    }
}

function formatRole(role) {
    return String(role || "")
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function Profile() {
    const user = getUser();

    if (!user) {
        return null;
    }

    const initials =
        user.name
            ?.split(" ")
            .map((part) => part[0])
            .join("")
            .slice(0, 2)
            .toUpperCase() || "U";

    return (
        <AppShell
            title="My Profile"
            subtitle="View your BizConnect account and business information."
        >
            <div className="profile-page">

                {/* Profile Header */}
                <section className="profile-hero">
                    <div className="profile-avatar">
                        {initials}
                    </div>

                    <div className="profile-hero-content">
                        <div className="profile-name-row">
                            <h2>{user.name || "Business User"}</h2>

                            <span className="profile-role-badge">
                                <ShieldCheck size={14} />
                                {formatRole(user.role)}
                            </span>
                        </div>

                        <p>
                            {user.businessName ||
                                "BizConnect Business Account"}
                        </p>
                    </div>
                </section>

                {/* Information */}
                <div className="profile-grid">

                    <section className="profile-card">
                        <div className="profile-card-header">
                            <div className="profile-card-icon">
                                <User size={18} />
                            </div>

                            <div>
                                <h3>Personal Information</h3>
                                <p>Your account information</p>
                            </div>
                        </div>

                        <div className="profile-info-list">

                            <div className="profile-info-item">
                                <span className="profile-info-label">
                                    Full Name
                                </span>

                                <span className="profile-info-value">
                                    {user.name || "Not provided"}
                                </span>
                            </div>

                            <div className="profile-info-item">
                                <span className="profile-info-label">
                                    Email
                                </span>

                                <span className="profile-info-value">
                                    {user.email || "Not provided"}
                                </span>
                            </div>

                            <div className="profile-info-item">
                                <span className="profile-info-label">
                                    Phone
                                </span>

                                <span className="profile-info-value">
                                    {user.phone || "Not provided"}
                                </span>
                            </div>

                            <div className="profile-info-item">
                                <span className="profile-info-label">
                                    Account Type
                                </span>

                                <span className="profile-info-value">
                                    {formatRole(user.role)}
                                </span>
                            </div>

                        </div>
                    </section>

                    <section className="profile-card">
                        <div className="profile-card-header">
                            <div className="profile-card-icon">
                                <Building2 size={18} />
                            </div>

                            <div>
                                <h3>Business Information</h3>
                                <p>Your business details</p>
                            </div>
                        </div>

                        <div className="profile-info-list">

                            <div className="profile-info-item">
                                <span className="profile-info-label">
                                    Business Name
                                </span>

                                <span className="profile-info-value">
                                    {user.businessName ||
                                        "Not provided"}
                                </span>
                            </div>

                            <div className="profile-info-item">
                                <span className="profile-info-label">
                                    Location
                                </span>

                                <span className="profile-info-value">
                                    <span className="profile-inline-value">
                                        <MapPin size={14} />
                                        {user.location ||
                                            user.address ||
                                            "Not provided"}
                                    </span>
                                </span>
                            </div>

                            <div className="profile-info-item">
                                <span className="profile-info-label">
                                    Email
                                </span>

                                <span className="profile-info-value">
                                    <span className="profile-inline-value">
                                        <Mail size={14} />
                                        {user.email ||
                                            "Not provided"}
                                    </span>
                                </span>
                            </div>

                            <div className="profile-info-item">
                                <span className="profile-info-label">
                                    Phone
                                </span>

                                <span className="profile-info-value">
                                    <span className="profile-inline-value">
                                        <Phone size={14} />
                                        {user.phone ||
                                            "Not provided"}
                                    </span>
                                </span>
                            </div>

                        </div>
                    </section>

                </div>

                {/* Account Status */}
                <section className="profile-status-card">
                    <div className="profile-status-icon">
                        <ShieldCheck size={20} />
                    </div>

                    <div>
                        <h3>Account Status</h3>
                        <p>
                            Your BizConnect account is active and ready
                            to use.
                        </p>
                    </div>

                    <span className="profile-active-badge">
                        Active
                    </span>
                </section>

            </div>
        </AppShell>
    );
}