import React, { useState, useCallback, useEffect } from "react";
import { useUsersData } from "../../hooks/users/useUsersData";
import { useUserStats } from "../../hooks/users/useUserStats";
import { useAuth } from "../../hooks/auth/useAuth";
import { useSearch } from "../../context/search/SearchContext";
import Modal from "../../components/shared/ui/Modal";
import UserForm from "../../components/users/UserForm";
import UsersTable from "../../components/users/UsersTable";
import UserStatsCards from "../../components/users/UserStatsCards";

const UsersPage = () => {
  const {
    users,
    loading,
    pagination,
    performSearch,
    changePage,
    deleteUser,
    createUser,
    updateUser,
    exportUsers,
  } = useUsersData();

  const { stats } = useUserStats();
  const { user } = useAuth();
  const isAdmin = user?.role === "Administrator";

  const { setSearchConfig } = useSearch();

  // Register search handler for the top bar when this page mounts
  useEffect(() => {
    setSearchConfig({
      onSearch: performSearch,
      placeholder: "Search users by name or email...",
    });
    return () => setSearchConfig({ onSearch: null, placeholder: "" });
  }, [performSearch, setSearchConfig]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  const openCreateModal = useCallback(() => {
    setEditingUser(null);
    setModalOpen(true);
  }, []);

  const openEditModal = useCallback((user) => {
    setEditingUser(user);
    setModalOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setEditingUser(null);
  }, []);

  const handleSubmit = useCallback(
    async (formData) => {
      let success = false;
      if (editingUser) {
        success = await updateUser(editingUser.id, formData);
      } else {
        success = await createUser(formData);
      }
      if (success) closeModal();
    },
    [editingUser, createUser, updateUser, closeModal]
  );

  const openDeleteModal = useCallback((id) => {
    setUserToDelete(id);
    setDeleteModalOpen(true);
  }, []);

  const closeDeleteModal = useCallback(() => {
    setDeleteModalOpen(false);
    setUserToDelete(null);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (userToDelete !== null) {
      await deleteUser(userToDelete);
      closeDeleteModal();
    }
  }, [userToDelete, deleteUser, closeDeleteModal]);

  // Show a loading spinner while the initial data is being fetched
  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-emerald" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <UserStatsCards
        totalUsers={stats.totalUsers}
        activeNow={stats.activeNow}
        newToday={stats.newToday}
        premiumUsers={stats.premiumUsers}
      />

      <div className="row g-4">
        <div className="col-12">
          <UsersTable
            users={users}
            pagination={pagination}
            loading={loading}
            onPageChange={changePage}
            onEdit={openEditModal}
            onDelete={openDeleteModal}
            title="All Users"
            subtitle="Manage your user base"
            actions={
              isAdmin ? (
                <>
                  <button className="btn-glass btn-primary" onClick={openCreateModal}>
                    <i className="fa-solid fa-plus" />
                    Add User
                  </button>
                  <button className="btn-glass" onClick={exportUsers}>
                    Export
                  </button>
                </>
              ) : undefined
            }
          />
        </div>
      </div>

      {/* Create/Edit User Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editingUser ? "Edit User" : "Add User"}
        footer={
          <>
            <button type="button" className="btn-glass" onClick={closeModal}>
              Cancel
            </button>
            <button type="submit" form="user-form" className="btn-glass btn-primary">
              {editingUser ? "Update User" : "Create User"}
            </button>
          </>
        }
      >
        <UserForm
          initialData={editingUser || {}}
          isEdit={!!editingUser}
          onSubmit={handleSubmit}
          formId="user-form"
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={closeDeleteModal}
        title="Delete User"
        footer={
          <>
            <button type="button" className="btn-glass" onClick={closeDeleteModal}>
              Cancel
            </button>
            <button type="button" className="btn-glass btn-danger" onClick={confirmDelete}>
              Delete Permanently
            </button>
          </>
        }
      >
        <div className="text-center">
          <i
            className="fa-solid fa-triangle-exclamation"
            style={{ fontSize: "3rem", color: "var(--coral)", marginBottom: "1rem" }}
          />
          <p style={{ color: "var(--text-secondary)", marginBottom: 0 }}>
            Are you sure you want to <strong>permanently delete</strong> this user?
          </p>
        </div>
      </Modal>
    </>
  );
};

export default UsersPage;