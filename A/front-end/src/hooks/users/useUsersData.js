import { useState, useEffect, useCallback, useRef } from "react";
import usersService from "../../services/users/usersService";
import { useToast } from "../../components/ui/Toast/ToastContext";

export function useUsersData() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
    perPage: 15,
    total: 0,
  });
  const [search, setSearch] = useState("");
  const { showToast } = useToast();
  const abortControllerRef = useRef(null);

  const fetchUsers = useCallback(
    async (page = 1, searchQuery = search) => {
      // Cancel previous request if any
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      const controller = new AbortController();
      abortControllerRef.current = controller;

      setLoading(true);
      setError(null);

      try {
        const response = await usersService.list(
          {
            page,
            search: searchQuery,
            per_page: pagination.perPage,
          },
          { signal: controller.signal }
        );

        // Backend returns { success, data: { ...pagination, data: [...] }, meta: { ... } }
        const responseData = response.data;
        const paginationEnvelope = responseData.data;   // pagination object
        const usersArray = paginationEnvelope?.data ?? [];
        const meta = responseData.meta ?? {};

        setUsers(usersArray);
        setPagination({
          currentPage: meta.current_page ?? paginationEnvelope.current_page ?? 1,
          lastPage: meta.last_page ?? paginationEnvelope.last_page ?? 1,
          perPage: meta.per_page ?? paginationEnvelope.per_page ?? 15,
          total: meta.total ?? paginationEnvelope.total ?? 0,
        });
      } catch (err) {
        if (err.name !== "CanceledError" && err.code !== "ERR_CANCELED") {
          const message =
            err.response?.data?.message || err.message || "Failed to load users.";
          showToast("error", "Error", message);
          setError(err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    },
    [search, pagination.perPage, showToast]
  );

  const changePage = useCallback(
    (page) => {
      fetchUsers(page);
    },
    [fetchUsers]
  );

  const performSearch = useCallback(
    (query) => {
      setSearch(query);
      // fetchUsers will be called by the effect when search changes
    },
    []
  );

  const deleteUser = useCallback(
    async (id) => {
      try {
        await usersService.delete(id);
        showToast("success", "Deleted", "User deleted successfully.");
        fetchUsers(pagination.currentPage);
      } catch (err) {
        const message = err.response?.data?.message || "Failed to delete user.";
        showToast("error", "Error", message);
      }
    },
    [fetchUsers, pagination.currentPage, showToast]
  );

  const createUser = useCallback(
    async (formData) => {
      try {
        await usersService.create(formData);
        showToast("success", "Created", "User created successfully.");
        fetchUsers(1);
        return true;
      } catch (err) {
        const message = err.response?.data?.message || "Failed to create user.";
        showToast("error", "Error", message);
        return false;
      }
    },
    [fetchUsers, showToast]
  );

  const updateUser = useCallback(
    async (id, formData) => {
      try {
        await usersService.update(id, formData);
        showToast("success", "Updated", "User updated successfully.");
        fetchUsers(pagination.currentPage);
        return true;
      } catch (err) {
        const message = err.response?.data?.message || "Failed to update user.";
        showToast("error", "Error", message);
        return false;
      }
    },
    [fetchUsers, pagination.currentPage, showToast]
  );

  const exportUsers = useCallback(async () => {
    try {
      const response = await usersService.export();
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `users_export_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showToast("success", "Exported", "Users exported successfully.");
    } catch (err) {
      const message = err.response?.data?.message || "Export failed.";
      showToast("error", "Error", message);
    }
  }, [showToast]);

  // Fetch users when search or page changes
  useEffect(() => {
    fetchUsers(1, search);
  }, [search, fetchUsers]);

  return {
    users,
    loading,
    error,
    pagination,
    search,
    performSearch,
    changePage,
    deleteUser,
    createUser,
    updateUser,
    exportUsers,
    refetch: () => fetchUsers(pagination.currentPage),
  };
}