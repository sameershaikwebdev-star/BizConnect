import { useEffect, useMemo, useState } from "react";
import {
    AlertCircle,
    Building2,
    CheckCircle2,
    Clock3,
    FileText,
    RefreshCw,
    Search,
    ShieldCheck,
    User,
    XCircle,
} from "lucide-react";

import AppShell from "../components/AppShell";
import api from "../services/api";

function normalizeRole(role) {
    return String(role || "")
        .trim()
        .toUpperCase();
}

function getUserId(user) {
    return user?.id ?? user?.userId;
}

function getVerificationStatus(user) {
    return String(
        user?.verificationStatus ||
        user?.status ||
        "PENDING"
    )
        .trim()
        .toUpperCase();
}

function formatStatus(status) {
    return String(status || "")
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function AdminVerification() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("ALL");

    const loadUsers = async (silent = false) => {
        try {
            if (silent) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const response = await api.get("/users");

            const data = Array.isArray(response.data)
                ? response.data
                : response.data?.content || [];

            setUsers(
                data.filter(
                    (user) =>
                        normalizeRole(user.role) ===
                        "WHOLESALER"
                )
            );
        } catch (err) {
            console.error(
                "Failed to load wholesaler verification:",
                err
            );

            setError(
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                "Unable to load wholesalers."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const filteredUsers = useMemo(() => {
        const query = search.trim().toLowerCase();

        return users.filter((user) => {
            const status = getVerificationStatus(user);

            const matchesFilter =
                filter === "ALL" ||
                status === filter;

            const matchesSearch =
                !query ||
                String(user.name || "")
                    .toLowerCase()
                    .includes(query) ||
                String(user.email || "")
                    .toLowerCase()
                    .includes(query) ||
                String(user.businessName || "")
                    .toLowerCase()
                    .includes(query);

            return matchesFilter && matchesSearch;
        });
    }, [users, search, filter]);

    const counts = useMemo(() => {
        return {
            all: users.length,

            pending: users.filter(
                (user) =>
                    getVerificationStatus(user) ===
                    "PENDING"
            ).length,

            approved: users.filter(
                (user) =>
                    getVerificationStatus(user) ===
                    "APPROVED"
            ).length,

            rejected: users.filter(
                (user) =>
                    getVerificationStatus(user) ===
                    "REJECTED"
            ).length,
        };
    }, [users]);

    return (
        <AppShell
            title="Wholesaler Verification"
            subtitle="Review wholesaler accounts and verification status."
            actions={
                <button
                    className="btn btn-secondary"
                    onClick={() => loadUsers(true)}
                    disabled={refreshing}
                >
                    <RefreshCw
                        size={15}
                        className={
                            refreshing ? "spin-icon" : ""
                        }
                    />

                    {refreshing
                        ? "Refreshing..."
                        : "Refresh"}
                </button>
            }
        >
            <div className="admin-page">

                {/* Summary */}

                <section className="verification-summary">

                    <div>
                        <Building2 size={18} />
                        <span>Total</span>
                        <strong>{counts.all}</strong>
                    </div>

                    <div>
                        <Clock3 size={18} />
                        <span>Pending</span>
                        <strong>{counts.pending}</strong>
                    </div>

                    <div>
                        <CheckCircle2 size={18} />
                        <span>Approved</span>
                        <strong>{counts.approved}</strong>
                    </div>

                    <div>
                        <XCircle size={18} />
                        <span>Rejected</span>
                        <strong>{counts.rejected}</strong>
                    </div>

                </section>


                {/* Toolbar */}

                <section className="admin-toolbar">

                    <div className="admin-search">
                        <Search size={16} />

                        <input
                            type="text"
                            placeholder="Search wholesalers or businesses..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                        />
                    </div>

                    <select
                        className="admin-role-filter"
                        value={filter}
                        onChange={(event) =>
                            setFilter(event.target.value)
                        }
                    >
                        <option value="ALL">
                            All
                        </option>

                        <option value="PENDING">
                            Pending
                        </option>

                        <option value="APPROVED">
                            Approved
                        </option>

                        <option value="REJECTED">
                            Rejected
                        </option>
                    </select>

                </section>


                {error && (
                    <div className="admin-alert admin-alert-error">
                        <AlertCircle size={17} />
                        <span>{error}</span>
                    </div>
                )}


                {loading ? (
                    <div className="admin-loading">
                        Loading wholesalers...
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="admin-empty">
                        <ShieldCheck size={30} />

                        <h3>
                            No wholesalers found
                        </h3>

                        <p>
                            There are no wholesalers matching
                            the current filters.
                        </p>
                    </div>
                ) : (
                    <div className="verification-grid">

                        {filteredUsers.map((user) => {
                            const status =
                                getVerificationStatus(
                                    user
                                );

                            return (
                                <article
                                    className="verification-card"
                                    key={getUserId(user)}
                                >

                                    <div className="verification-card-header">

                                        <div className="verification-avatar">
                                            {(user.businessName ||
                                                user.name ||
                                                "B")
                                                .slice(0, 2)
                                                .toUpperCase()}
                                        </div>

                                        <div>
                                            <h3>
                                                {user.businessName ||
                                                    "Business"}
                                            </h3>

                                            <p>
                                                {user.name ||
                                                    "Wholesaler"}
                                            </p>
                                        </div>

                                    </div>


                                    <div className="verification-info">

                                        <div>
                                            <User size={14} />
                                            <span>
                                                {user.name ||
                                                    "Not provided"}
                                            </span>
                                        </div>

                                        <div>
                                            <Building2 size={14} />
                                            <span>
                                                {user.businessName ||
                                                    "Not provided"}
                                            </span>
                                        </div>

                                        <div>
                                            <FileText size={14} />
                                            <span>
                                                Documents can be
                                                reviewed here
                                            </span>
                                        </div>

                                    </div>


                                    <div className="verification-card-footer">

                                        <span
                                            className={`verification-status verification-status-${status.toLowerCase()}`}
                                        >
                                            {status ===
                                                "APPROVED" && (
                                                    <CheckCircle2
                                                        size={13}
                                                    />
                                                )}

                                            {status ===
                                                "REJECTED" && (
                                                    <XCircle
                                                        size={13}
                                                    />
                                                )}

                                            {status ===
                                                "PENDING" && (
                                                    <Clock3
                                                        size={13}
                                                    />
                                                )}

                                            {formatStatus(status)}
                                        </span>

                                        <span className="verification-id">
                                            #{getUserId(user)}
                                        </span>

                                    </div>

                                </article>
                            );
                        })}

                    </div>
                )}

            </div>
        </AppShell>
    );
}