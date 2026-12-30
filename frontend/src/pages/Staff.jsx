import { useCallback, useEffect, useState } from "react";
import {
  Users,
  UserCheck,
  UserX,
  Search,
  Plus,
  Pencil,
  X,
  ShieldCheck,
  ShieldAlert,
  Mail,
} from "lucide-react";

import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";

function getListData(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  throw new Error("Unexpected staff API response.");
}

function getApiErrorMessage(error, fallback) {
  const data = error.response?.data;

  if (!data) {
    return fallback;
  }

  if (typeof data === "string") {
    return data;
  }

  if (data.detail) {
    return data.detail;
  }

  if (typeof data === "object") {
    return Object.entries(data)
      .map(([field, messages]) => {
        const message = Array.isArray(messages)
          ? messages.join(" ")
          : messages;

        return `${field}: ${message}`;
      })
      .join(" ");
  }

  return fallback;
}

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN");
}

const emptyAddForm = {
  username: "",
  email: "",
  password: "",
};

function Staff() {
  const { isOwner, user: currentUser } = useAuth();

  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPerson, setEditingPerson] = useState(null);
  const [editEmail, setEditEmail] = useState("");
  const [addForm, setAddForm] = useState(emptyAddForm);
  const [formError, setFormError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");

  const fetchStaff = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      }
      setPageError("");

      const response = await axiosInstance.get("auth/staff/");
      setStaff(getListData(response.data));
    } catch (error) {
      console.error("Fetch Staff Error:", error);
      setPageError(getApiErrorMessage(error, "Unable to load staff accounts."));
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!isOwner) {
      return undefined;
    }

    let active = true;

    axiosInstance
      .get("auth/staff/")
      .then((response) => {
        if (!active) return;
        setStaff(getListData(response.data));
        setPageError("");
      })
      .catch((error) => {
        if (!active) return;
        console.error("Fetch Staff Error:", error);
        setPageError(
          getApiErrorMessage(error, "Unable to load staff accounts.")
        );
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isOwner]);

  if (!isOwner) {
    return (
      <div className="animate-entry glass rounded-2xl p-10 text-center space-y-4">
        <ShieldAlert size={36} className="mx-auto text-red-400" />
        <h2 className="text-2xl font-serif italic text-white">
          Owner Access Required
        </h2>
        <p className="text-sm text-gray-400 max-w-md mx-auto">
          Staff account management is restricted to store owners. Contact your
          owner account if you need changes to staff access.
        </p>
      </div>
    );
  }

  // Statistics
  const totalStaff = staff.length;
  const activeStaff = staff.filter((person) => person.is_active).length;
  const inactiveStaff = staff.filter((person) => !person.is_active).length;
  const ownerCount = staff.filter((person) => person.role === "OWNER").length;

  // Search and filter
  const filteredStaff = staff.filter((person) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      person.username.toLowerCase().includes(search) ||
      (person.email || "").toLowerCase().includes(search) ||
      person.role.toLowerCase().includes(search);

    const matchesFilter =
      activeFilter === "ALL" ||
      (activeFilter === "ACTIVE" && person.is_active) ||
      (activeFilter === "INACTIVE" && !person.is_active);

    return matchesSearch && matchesFilter;
  });

  const handleOpenAddModal = () => {
    setAddForm(emptyAddForm);
    setFormError("");
    setSuccessMessage("");
    setShowAddModal(true);
  };

  const handleCloseAddModal = () => {
    if (saving) return;
    setShowAddModal(false);
    setAddForm(emptyAddForm);
    setFormError("");
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();

    const payload = {
      username: addForm.username.trim(),
      email: addForm.email.trim().toLowerCase(),
      password: addForm.password,
    };

    if (!payload.username || !payload.email || !payload.password) {
      setFormError("Please enter username, email, and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
      setFormError("Please enter a valid email address.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");
      setSuccessMessage("");

      await axiosInstance.post("auth/register/", payload);
      await fetchStaff(false);

      setSuccessMessage(`Staff account "${payload.username}" created.`);
      setAddForm(emptyAddForm);
      setShowAddModal(false);
    } catch (error) {
      console.error("Register Staff Error:", error);
      setFormError(
        getApiErrorMessage(error, "Unable to create staff account.")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleOpenEditModal = (person) => {
    setEditingPerson(person);
    setEditEmail(person.email || "");
    setFormError("");
    setSuccessMessage("");
  };

  const handleCloseEditModal = () => {
    if (saving) return;
    setEditingPerson(null);
    setEditEmail("");
    setFormError("");
  };

  const handleSaveEmail = async (e) => {
    e.preventDefault();
    if (!editingPerson) return;

    const cleanedEmail = editEmail.trim().toLowerCase();
    if (cleanedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail)) {
      setFormError("Please enter a valid email address.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");
      setSuccessMessage("");

      await axiosInstance.patch(`auth/staff/${editingPerson.id}/`, {
        email: cleanedEmail,
      });
      await fetchStaff(false);

      setSuccessMessage(`Updated email for "${editingPerson.username}".`);
      setEditingPerson(null);
      setEditEmail("");
    } catch (error) {
      console.error("Update Staff Error:", error);
      setFormError(
        getApiErrorMessage(error, "Unable to update staff account.")
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (person) => {
    const actionLabel = person.is_active ? "deactivate" : "activate";
    const confirmed = window.confirm(
      `Are you sure you want to ${actionLabel} "${person.username}"?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(person.id);
      setPageError("");
      setSuccessMessage("");

      await axiosInstance.patch(`auth/staff/${person.id}/`, {
        is_active: !person.is_active,
      });
      await fetchStaff(false);

      setSuccessMessage(
        `"${person.username}" is now ${!person.is_active ? "active" : "inactive"}.`
      );
    } catch (error) {
      console.error("Toggle Staff Status Error:", error);
      setPageError(
        getApiErrorMessage(error, `Unable to ${actionLabel} staff account.`)
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="animate-entry space-y-8">

      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-gray-500 mb-2">
            Administration / Staff
          </p>

          <h1 className="text-3xl font-serif italic text-white">
            Staff Management
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Register staff accounts and manage their active status.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddModal}
          className="silver-btn flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-medium"
        >
          <Plus size={17} />
          Add Staff Member
        </button>
      </div>

      {/* Feedback */}
      {pageError && (
        <div className="border border-red-500/20 bg-red-500/5 rounded-xl p-4">
          <p className="text-sm text-red-400">{pageError}</p>
        </div>
      )}

      {successMessage && (
        <div className="border border-emerald-500/20 bg-emerald-500/5 rounded-xl p-4">
          <p className="text-sm text-emerald-400">{successMessage}</p>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        <StatCard
          title="Total Accounts"
          value={loading ? "..." : totalStaff}
          icon={<Users size={19} />}
        />

        <StatCard
          title="Active Accounts"
          value={loading ? "..." : activeStaff}
          icon={<UserCheck size={19} />}
          color="text-green-400"
        />

        <StatCard
          title="Inactive Accounts"
          value={loading ? "..." : inactiveStaff}
          icon={<UserX size={19} />}
          color="text-red-400"
        />

        <StatCard
          title="Owners"
          value={loading ? "..." : ownerCount}
          icon={<ShieldCheck size={19} />}
          color="text-blue-400"
        />

      </div>

      {/* Staff Directory */}
      <div className="glass rounded-2xl overflow-hidden">

        {/* Search and Filter */}
        <div className="p-5 border-b border-white/10 flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">

          <div>
            <h2 className="text-lg font-serif italic text-white">
              Staff Directory
            </h2>

            <p className="text-xs text-gray-500 mt-1">
              Live accounts from Django authentication. New registrations are always created with the STAFF role.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search username or email..."
                className="w-full sm:w-64 bg-white/5 border border-white/10 rounded-lg py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-white/30"
              />
            </div>

            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
              className="bg-[#111111] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-gray-300 outline-none"
            >
              <option value="ALL">All Accounts</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>

          </div>
        </div>

        {/* Staff Table */}
        <div className="overflow-x-auto">

          <table className="w-full text-left min-w-max">

            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
                <th className="px-6 py-4 font-medium">Username</th>
                <th className="px-6 py-4 font-medium">Email</th>
                <th className="px-6 py-4 font-medium">Role</th>
                <th className="px-6 py-4 font-medium">Joined Date</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">

              {loading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center text-gray-400">
                    Loading staff accounts...
                  </td>
                </tr>
              ) : filteredStaff.length > 0 ? (
                filteredStaff.map((person) => {
                  const isSelf = currentUser?.id === person.id;
                  const canToggleStatus =
                    person.role !== "OWNER" && !isSelf;

                  return (
                    <tr
                      key={person.id}
                      className="hover:bg-white/5 transition-colors"
                    >

                      {/* Username */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-sm font-medium text-white">
                            {person.username.charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <p className="text-sm font-medium text-white">
                              {person.username}
                              {isSelf && (
                                <span className="ml-2 text-[10px] font-mono text-gray-500">
                                  (YOU)
                                </span>
                              )}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="px-6 py-4">
                        <p className="text-xs text-gray-300 flex items-center gap-2">
                          <Mail size={13} className="text-gray-500" />
                          {person.email || "Not provided"}
                        </p>
                      </td>

                      {/* Role */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full border text-xs ${
                            person.role === "OWNER"
                              ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                              : "bg-white/5 text-gray-400 border-white/10"
                          }`}
                        >
                          {person.role}
                        </span>
                      </td>

                      {/* Joined Date */}
                      <td className="px-6 py-4">
                        <span className="text-xs font-mono text-gray-400">
                          {formatDate(person.date_joined)}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-3 py-1 rounded-full border text-xs ${
                            person.is_active
                              ? "bg-green-500/10 text-green-400 border-green-500/20"
                              : "bg-red-500/10 text-red-400 border-red-500/20"
                          }`}
                        >
                          {person.is_active ? "ACTIVE" : "INACTIVE"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">

                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(person)}
                            title="Edit email"
                            className="p-2 rounded-lg bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleStatus(person)}
                            title={
                              canToggleStatus
                                ? person.is_active
                                  ? "Deactivate account"
                                  : "Activate account"
                                : "Owner accounts cannot be deactivated here"
                            }
                            disabled={!canToggleStatus || updatingId === person.id}
                            className="p-2 rounded-lg bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            {person.is_active ? (
                              <UserX size={15} />
                            ) : (
                              <UserCheck size={15} />
                            )}
                          </button>

                        </div>
                      </td>

                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <Users
                      size={28}
                      className="mx-auto text-gray-600 mb-3"
                    />

                    <p className="text-sm text-gray-400">
                      {pageError
                        ? "Staff accounts could not be loaded."
                        : "No staff accounts found."}
                    </p>
                  </td>
                </tr>
              )}

            </tbody>
          </table>

        </div>

        <div className="px-6 py-4 border-t border-white/10">
          <p className="text-xs text-gray-500">
            Showing {filteredStaff.length} of {totalStaff} accounts
          </p>
        </div>

      </div>

      {/* Add Staff Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">

          <div className="w-full max-w-lg glass rounded-2xl p-6">

            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-serif italic text-white">
                  Add Staff Member
                </h2>

                <p className="text-xs text-gray-500 mt-1">
                  Creates a new Django user with the STAFF role.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseAddModal}
                disabled={saving}
                aria-label="Close modal"
                className="p-2 rounded-lg hover:bg-white/10 text-gray-400 disabled:opacity-40"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleCreateStaff} className="space-y-4">

              <FormInput
                label="Username"
                name="username"
                value={addForm.username}
                onChange={(e) => {
                  setAddForm((prev) => ({ ...prev, username: e.target.value }));
                  setFormError("");
                }}
                placeholder="Enter username"
                required
              />

              <FormInput
                label="Email Address"
                name="email"
                type="email"
                value={addForm.email}
                onChange={(e) => {
                  setAddForm((prev) => ({ ...prev, email: e.target.value }));
                  setFormError("");
                }}
                placeholder="staff@example.com"
                required
              />

              <FormInput
                label="Password"
                name="password"
                type="password"
                value={addForm.password}
                onChange={(e) => {
                  setAddForm((prev) => ({ ...prev, password: e.target.value }));
                  setFormError("");
                }}
                placeholder="At least 8 characters"
                required
              />

              {formError && (
                <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                  {formError}
                </p>
              )}

              <div className="flex gap-3 pt-3">

                <button
                  type="button"
                  onClick={handleCloseAddModal}
                  disabled={saving}
                  className="flex-1 px-4 py-3 rounded-xl border border-white/10 text-sm text-gray-400 hover:bg-white/5 disabled:opacity-40"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 silver-btn px-4 py-3 rounded-xl text-sm font-medium disabled:opacity-50"
                >
                  {saving ? "Creating..." : "Create Staff"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

      {/* Edit Staff Email Modal */}
      {editingPerson && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">

          <div className="w-full max-w-lg glass rounded-2xl p-6">

            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-serif italic text-white">
                  Edit Staff Email
                </h2>

                <p className="text-xs text-gray-500 mt-1">
                  Updating account: {editingPerson.username} ({editingPerson.role})
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseEditModal}
                disabled={saving}
                aria-label="Close modal"
                className="p-2 rounded-lg hover:bg-white/10 text-gray-400 disabled:opacity-40"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSaveEmail} className="space-y-4">

              <FormInput
                label="Email Address"
                name="email"
                type="email"
                value={editEmail}
                onChange={(e) => {
                  setEditEmail(e.target.value);
                  setFormError("");
                }}
                placeholder="staff@example.com"
              />

              {formError && (
                <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                  {formError}
                </p>
              )}

              <div className="flex gap-3 pt-3">

                <button
                  type="button"
                  onClick={handleCloseEditModal}
                  disabled={saving}
                  className="flex-1 px-4 py-3 rounded-xl border border-white/10 text-sm text-gray-400 hover:bg-white/5 disabled:opacity-40"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 silver-btn px-4 py-3 rounded-xl text-sm font-medium disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Email"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

// Reusable statistics card
function StatCard({ title, value, icon, color = "text-white" }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-gray-500">{title}</p>
        <span className={color}>{icon}</span>
      </div>

      <h3 className={`text-2xl font-medium ${color}`}>
        {value}
      </h3>
    </div>
  );
}

// Reusable form input
function FormInput({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  required = false,
}) {
  return (
    <div>
      <label className="block text-xs text-gray-400 mb-2">
        {label}
      </label>

      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
      />
    </div>
  );
}

export default Staff;
