"use client";

import { useMemo, useState } from "react";
import { fetchUsers, updateUserStatus } from "@/lib/api";
import { formatPostDate, getInitials } from "@/lib/format";
import type { User, UserStatus } from "@/types/blog";
import styles from "./UsersManager.module.css";

type StatusTab = "all" | UserStatus;

type UsersManagerProps = {
  initialUsers: User[];
  currentUserId: number;
};

const TABS: { key: StatusTab; label: string }[] = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "all", label: "All" },
];

export function UsersManager({
  initialUsers,
  currentUserId,
}: UsersManagerProps) {
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [activeTab, setActiveTab] = useState<StatusTab>("pending");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const counts = useMemo(() => {
    return {
      all: users.length,
      pending: users.filter((u) => u.status === "pending").length,
      approved: users.filter((u) => u.status === "approved").length,
      rejected: users.filter((u) => u.status === "rejected").length,
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (activeTab !== "all" && u.status !== activeTab) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
      );
    });
  }, [users, activeTab, search]);

  async function handleRefresh() {
    setError(null);
    setRefreshing(true);
    try {
      const latest = await fetchUsers();
      setUsers(latest);
    } catch (err) {
      setError((err as Error).message || "Could not refresh users.");
    } finally {
      setRefreshing(false);
    }
  }

  async function handleStatusChange(
    userId: number,
    nextStatus: "approved" | "rejected"
  ) {
    setError(null);
    setUpdatingId(userId);
    try {
      const updated = await updateUserStatus(userId, nextStatus);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
    } catch (err) {
      setError((err as Error).message || "Failed to update user status.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Users &amp; Approvals</h1>
          <p className={styles.subtitle}>
            Review new sign-up requests and manage account access.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className={styles.refreshBtn}
        >
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className={styles.controls}>
        <div className={styles.tabs} role="tablist" aria-label="Filter by status">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`${styles.tab} ${
                activeTab === tab.key ? styles.tabActive : ""
              }`}
            >
              <span>{tab.label}</span>
              <span className={styles.tabCount}>{counts[tab.key]}</span>
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or email..."
          className={styles.searchInput}
          aria-label="Search users"
        />
      </div>

      {error && (
        <div role="alert" className={styles.errorBox}>
          {error}
        </div>
      )}

      {filteredUsers.length === 0 ? (
        <div className={styles.emptyState}>
          <p className={styles.emptyTitle}>No users in this view</p>
          <p className={styles.emptyText}>
            {activeTab === "pending"
              ? "All sign-up requests have been reviewed."
              : "Try switching tabs or clearing your search."}
          </p>
        </div>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th className={styles.actionsCol}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => {
                const isSelf = user.id === currentUserId;
                const isBusy = updatingId === user.id;

                return (
                  <tr key={user.id}>
                    <td>
                      <div className={styles.userCell}>
                        <span className={styles.avatar}>
                          {getInitials(user.name)}
                        </span>
                        <div>
                          <div className={styles.name}>
                            {user.name}{" "}
                            {isSelf && <span className={styles.youTag}>(You)</span>}
                          </div>
                          <div className={styles.email}>
                            {user.email}
                            {user.job_title ? ` · ${user.job_title}` : ""}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={styles.rolePill}>{user.role}</span>
                    </td>
                    <td>
                      <span
                        className={`${styles.statusPill} ${
                          user.status === "approved"
                            ? styles.statusApproved
                            : user.status === "rejected"
                              ? styles.statusRejected
                              : styles.statusPending
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className={styles.dateCell}>
                      {formatPostDate(user.created_at)}
                    </td>
                    <td className={styles.actionsCol}>
                      {isSelf ? (
                        <span className={styles.selfNote}>Current account</span>
                      ) : (
                        <div className={styles.rowActions}>
                          {user.status !== "approved" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleStatusChange(user.id, "approved")
                              }
                              className={styles.approveBtn}
                            >
                              {isBusy ? "Saving..." : "Approve"}
                            </button>
                          )}
                          {user.status !== "rejected" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleStatusChange(user.id, "rejected")
                              }
                              className={styles.rejectBtn}
                            >
                              {isBusy ? "Saving..." : "Reject"}
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}