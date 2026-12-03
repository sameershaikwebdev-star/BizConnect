import { useEffect, useMemo, useState } from "react";
import {
    AlertCircle,
    Building2,
    Mail,
    RefreshCw,
    Search,
    ShieldCheck,
    User,
    Users,
} from "lucide-react";

import AppShell from "../components/AppShell";
import api from "../services/api";

function normalizeRole(role) {
    return String(role || "")
        .trim()
        .toUpperCase();
}

function formatRole(role) {
    return normalizeRole(role)
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getUserId(user) {
    return user?.id ?? user?.userId;
}

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");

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

            setUsers(data);
        } catch (err) {
            console.error("Failed to load users:", err);

            setError(
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                "Unable to load users."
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
            const role = normalizeRole(user.role);

            const matchesRole =
                roleFilter === "ALL" ||
                role === roleFilter;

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

            return matchesRole && matchesSearch;
        });
    }, [users, search, roleFilter]);

    return (
        <AppShell
            title="Users"
            subtitle="Manage and review BizConnect marketplace accounts."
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

                {/* Toolbar */}

                <section className="admin-toolbar">

                    <div className="admin-search">
                        <Search size={16} />

                        <input
                            type="text"
                            placeholder="Search users, email or business..."
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                        />
                    </div>

                    <select
                        className="admin-role-filter"
                        value={roleFilter}
                        onChange={(event) =>
                            setRoleFilter(event.target.value)
                        }
                    >
                        <option value="ALL">
                            All Roles
                        </option>

                        <option value="RETAILER">
                            Retailers
                        </option>

                        <option value="WHOLESALER">
                            Wholesalers
                        </option>

                        <option value="ADMIN">
                            Admins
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
                        Loading users...
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="admin-empty">
                        <Users size={30} />

                        <h3>No users found</h3>

                        <p>
                            Try changing your search or role
                            filter.
                        </p>
                    </div>
                ) : (
                    <section className="admin-users-table-wrap">

                        <table className="admin-users-table">

                            <thead>
                            <tr>
                                <th>User</th>
                                <th>Business</th>
                                <th>Contact</th>
                                <th>Role</th>
                                <th>ID</th>
                            </tr>
                            </thead>

                            <tbody>
                            {filteredUsers.map((user) => (
                                <tr key={getUserId(user)}>

                                    <td>
                                        <div className="admin-user-cell">

                                            <div className="admin-user-avatar">
                                                {(user.name ||
                                                    "U")
                                                    .slice(0, 2)
                                                    .toUpperCase()}
                                            </div>

                                            <div>
                                                <strong>
                                                    {user.name ||
                                                        "Unnamed User"}
                                                </strong>

                                                <span>
                                                        {user.email ||
                                                            "No email"}
                                                    </span>
                                            </div>

                                        </div>
                                    </td>

                                    <td>
                                        <div className="admin-business-cell">
                                            <Building2 size={14} />

                                            <span>
                                                    {user.businessName ||
                                                        "—"}
                                                </span>
                                        </div>
                                    </td>

                                    <td>
                                        <div className="admin-contact-cell">

                                                <span>
                                                    <Mail
                                                        size={13}
                                                    />
                                                    {user.email ||
                                                        "—"}
                                                </span>

                                            {user.phone && (
                                                <span>
                                                        {user.phone}
                                                    </span>
                                            )}

                                        </div>
                                    </td>

                                    <td>
                                            <span
                                                className={`admin-role-badge admin-role-${normalizeRole(
                                                    user.role
                                                ).toLowerCase()}`}
                                            >
                                                {normalizeRole(
                                                    user.role
                                                ) ===
                                                "ADMIN" ? (
                                                    <ShieldCheck
                                                        size={12}
                                                    />
                                                ) : (
                                                    <User
                                                        size={12}
                                                    />
                                                )}

                                                {formatRole(
                                                    user.role
                                                )}
                                            </span>
                                    </td>

                                    <td>
                                            <span className="admin-user-id">
                                                #{getUserId(user)}
                                            </span>
                                    </td>

                                </tr>
                            ))}
                            </tbody>

                        </table>

                    </section>
                )}

            </div>
        </AppShell>
    );
}