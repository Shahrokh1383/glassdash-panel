import React from "react";
import StatusBadge from "../shared/ui/StatusBadge";
import TableCard from "../shared/cards/TableCard";
import { useAuth } from "../../hooks/auth/useAuth";

const getAvatarColor = (role) => {
  const map = {
    Administrator: "emerald",
    Editor: "gold",
    Moderator: "coral",
    User: "slate",
  };
  return map[role] || "slate";
};

const getInitials = (name) => {
  if (!name) return "??";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

const UsersTable = ({
  users,
  pagination,
  onPageChange,
  onEdit,
  onDelete,
  loading,
  title,
  subtitle,
  actions,
}) => {
  const { user } = useAuth();
  const isAdmin = user?.role === "Administrator";

  const renderPagination = () => {
    const { currentPage, lastPage, total, perPage } = pagination;
    if (lastPage <= 1) return null;

    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(lastPage, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    if (start > 1) {
      pages.push(1);
      if (start > 2) pages.push("...");
    }
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    if (end < lastPage) {
      if (end < lastPage - 1) pages.push("...");
      pages.push(lastPage);
    }

    return (
      <div className="pagination-wrapper">
        <div className="pagination-info">
          Showing {Math.min((currentPage - 1) * perPage + 1, total)}–{Math.min(currentPage * perPage, total)} of {total} users
        </div>
        <div className="pagination-controls">
          <button
            className="pagination-btn"
            disabled={currentPage === 1}
            onClick={() => onPageChange(currentPage - 1)}
          >
            <i className="fa-solid fa-chevron-left" />
          </button>
          {pages.map((p, idx) =>
            p === "..." ? (
              <span key={`ellipsis-${idx}`} className="pagination-btn" style={{ cursor: "default" }}>...</span>
            ) : (
              <button
                key={p}
                className={`pagination-btn ${p === currentPage ? "active" : ""}`}
                onClick={() => onPageChange(p)}
              >
                {p}
              </button>
            )
          )}
          <button
            className="pagination-btn"
            disabled={currentPage === lastPage}
            onClick={() => onPageChange(currentPage + 1)}
          >
            <i className="fa-solid fa-chevron-right" />
          </button>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    if (loading) {
      return <div className="text-center py-5">Loading users...</div>;
    }

    if (!users.length) {
      return (
        <div className="empty-state">
          <i className="fa-solid fa-users-slash" />
          <h4>No users found</h4>
          <p>Try adjusting your search or add a new user.</p>
        </div>
      );
    }

    return (
      <>
        <div className="table-wrapper users-table-wrapper">
          <table className="table-custom users-table">
            <thead>
              <tr>
                <th>USER</th>
                <th>ROLE</th>
                <th>STATUS</th>
                <th>JOINED</th>
                <th>LAST ACTIVE</th>
                {isAdmin && <th>ACTIONS</th>}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="user-cell">
                      <div className={`user-cell-avatar avatar-${getAvatarColor(u.role)}`}>
                        {getInitials(u.name)}
                      </div>
                      <div className="user-cell-info">
                        <span className="user-cell-name">{u.name}</span>
                        <span className="user-cell-email">{u.email}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="role-badge">{u.role}</span>
                  </td>
                  <td>
                    <StatusBadge status={u.status} />
                  </td>
                  <td>{new Date(u.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</td>
                  <td>{u.last_active_at ? new Date(u.last_active_at).toLocaleString() : "Never"}</td>
                  {isAdmin && (
                    <td>
                      <div className="action-cell">
                        <button className="btn-action edit" onClick={() => onEdit(u)} title="Edit">
                          <i className="fa-solid fa-pencil" />
                        </button>
                        <button className="btn-action delete" onClick={() => onDelete(u.id)} title="Delete">
                          <i className="fa-solid fa-trash" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {renderPagination()}
      </>
    );
  };

  return (
    <TableCard className="users-table-card" title={title} subtitle={subtitle} actions={actions}>
      {renderContent()}
    </TableCard>
  );
};

export default UsersTable;