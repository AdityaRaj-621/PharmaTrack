
import { useState, useEffect, useCallback } from "react";

import {
  Search,
  Plus,
  Truck,
  Users,
  Phone,
  Mail,
  MapPin,
  Pencil,
  Trash2,
  X,
  Eye,
  Building2,
} from "lucide-react";

import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";

// Initial form values
const initialForm = {
  name: "",
  contact_person: "",
  phone_number: "",
  email: "",
  address: "",
};

// Normalize API list responses
function getListData(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  throw new Error("Unexpected suppliers API response.");
}

// API error handler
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

function Suppliers() {
  const { isOwner } = useAuth();
  // Backend data
  const [suppliers, setSuppliers] = useState([]);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Page error
  const [pageError, setPageError] = useState("");

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedSupplier, setSelectedSupplier] = useState(null);

  // Search and filter
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  // Form error
  const [formError, setFormError] = useState("");

  // Form data
  const [formData, setFormData] = useState(initialForm);

  // --------------------------------
  // Fetch Suppliers
  // --------------------------------

  const fetchSuppliers = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      setPageError("");

      const response = await axiosInstance.get("suppliers/");

      setSuppliers(getListData(response.data));
    } catch (error) {
      console.error("Fetch Suppliers Error:", error);

      setPageError(
        getApiErrorMessage(
          error,
          "Unable to load suppliers."
        )
      );
    } finally {
      if (showLoader) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let active = true;

    axiosInstance
      .get("suppliers/")
      .then((response) => {
        if (!active) return;
        setSuppliers(getListData(response.data));
        setPageError("");
      })
      .catch((error) => {
        if (!active) return;
        console.error("Fetch Suppliers Error:", error);
        setPageError(
          getApiErrorMessage(error, "Unable to load suppliers.")
        );
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // --------------------------------
  // Statistics
  // --------------------------------

  const totalSuppliers = suppliers.length;

  const emailSuppliers = suppliers.filter(
    (supplier) => supplier.email
  ).length;

  const noEmailSuppliers = totalSuppliers - emailSuppliers;

  // --------------------------------
  // Search and Filter
  // --------------------------------

  const filteredSuppliers = suppliers.filter((supplier) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      supplier.name.toLowerCase().includes(search) ||
      supplier.contact_person.toLowerCase().includes(search) ||
      (supplier.email || "").toLowerCase().includes(search) ||
      supplier.phone_number.includes(search) ||
      supplier.address.toLowerCase().includes(search);

    let matchesFilter = true;

    if (activeFilter === "with-email") {
      matchesFilter = Boolean(supplier.email);
    } else if (activeFilter === "without-email") {
      matchesFilter = !supplier.email;
    }

    return matchesSearch && matchesFilter;
  });

  // --------------------------------
  // Handle Form Inputs
  // --------------------------------

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setFormError("");
  };

  // --------------------------------
  // Reset Form
  // --------------------------------

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
    setFormError("");
  };

  // --------------------------------
  // Open Add Supplier Modal
  // --------------------------------

  const handleAddSupplier = () => {
    resetForm();
    setShowModal(true);
  };

  // --------------------------------
  // Open Edit Supplier Modal
  // --------------------------------

  const handleEdit = (supplier) => {
    setFormData({
      name: supplier.name,
      contact_person: supplier.contact_person,
      phone_number: supplier.phone_number,
      email: supplier.email || "",
      address: supplier.address,
    });

    setEditingId(supplier.id);
    setFormError("");
    setSelectedSupplier(null);
    setShowModal(true);
  };

  // --------------------------------
  // Save Supplier
  // --------------------------------

  const handleSaveSupplier = async (e) => {
    e.preventDefault();

    const cleanedData = {
      name: formData.name.trim(),
      contact_person: formData.contact_person.trim(),
      phone_number: formData.phone_number.trim(),
      email: formData.email.trim().toLowerCase(),
      address: formData.address.trim(),
    };

    // Required field validation
    if (
      !cleanedData.name ||
      !cleanedData.contact_person ||
      !cleanedData.phone_number ||
      !cleanedData.address
    ) {
      setFormError(
        "Please fill in all required fields."
      );
      return;
    }

    // Phone length validation
    if (cleanedData.phone_number.length > 15) {
      setFormError(
        "Phone number cannot exceed 15 characters."
      );
      return;
    }

    // Optional email validation
    if (
      cleanedData.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedData.email)
    ) {
      setFormError("Enter a valid email address.");
      return;
    }

    // Frontend duplicate email check
    const duplicateEmail = suppliers.some(
      (supplier) =>
        cleanedData.email &&
        (supplier.email || "").toLowerCase() === cleanedData.email &&
        String(supplier.id) !== String(editingId)
    );

    if (duplicateEmail) {
      setFormError(
        "A supplier with this email already exists."
      );
      return;
    }

    // Frontend duplicate phone check
    const duplicatePhone = suppliers.some(
      (supplier) =>
        supplier.phone_number === cleanedData.phone_number &&
        String(supplier.id) !== String(editingId)
    );

    if (duplicatePhone) {
      setFormError(
        "A supplier with this phone number already exists."
      );
      return;
    }

    // Match Django serializer fields
    const payload = {
      ...cleanedData,
      email: cleanedData.email || null,
    };

    try {
      setSaving(true);
      setFormError("");

      // Update supplier
      if (editingId !== null) {
        await axiosInstance.patch(
          `suppliers/${editingId}/`,
          payload
        );
      }

      // Add supplier
      else {
        await axiosInstance.post(
          "suppliers/",
          payload
        );
      }

      // Refresh database records
      await fetchSuppliers(false);

      resetForm();
      setShowModal(false);
    } catch (error) {
      console.error("Save Supplier Error:", error);

      setFormError(
        getApiErrorMessage(
          error,
          "Unable to save supplier."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------
  // Delete Supplier
  // --------------------------------

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this supplier?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setPageError("");

      await axiosInstance.delete(`suppliers/${id}/`);

      if (selectedSupplier?.id === id) {
        setSelectedSupplier(null);
      }

      await fetchSuppliers(false);
    } catch (error) {
      console.error("Delete Supplier Error:", error);

      setPageError(
        getApiErrorMessage(
          error,
          "Unable to delete supplier. It may be associated with existing inventory batches."
        )
      );
    } finally {
      setDeletingId(null);
    }
  };

  // --------------------------------
  // Close Form Modal
  // --------------------------------

  const handleCloseModal = () => {
    if (saving) return;

    resetForm();
    setShowModal(false);
  };

  // --------------------------------
  // UI
  // --------------------------------

  return (
    <div className="space-y-8 animate-entry">

      {/* Page Heading */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-5">

        <div>
          <p className="font-mono text-xs tracking-widest text-gray-500 mb-3">
            SUPPLIER MANAGEMENT / DIRECTORY
          </p>

          <h1 className="font-serif text-4xl italic text-white">
            Suppliers
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Manage your medicine suppliers and their contact information.
          </p>
        </div>

        {isOwner && (
          <button
            onClick={handleAddSupplier}
            className="flex items-center justify-center gap-2 px-5 py-3 bg-white text-black rounded-xl text-sm font-semibold hover:bg-gray-200 transition"
          >
            <Plus size={17} />
            Add Supplier
          </button>
        )}

      </section>

      {/* Page Error */}
      {pageError && (
        <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4">
          <p className="text-sm text-red-400">
            {pageError}
          </p>
        </div>
      )}

      {/* Statistics Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">

        <div className="glass p-5 rounded-2xl">

          <div className="flex justify-between items-start">
            <p className="text-xs text-gray-500">
              Total Suppliers
            </p>

            <Users size={19} className="text-gray-400" />
          </div>

          <h2 className="text-3xl font-semibold mt-4">
            {loading ? "..." : totalSuppliers}
          </h2>

          <p className="text-xs text-gray-500 mt-2">
            Registered suppliers
          </p>

        </div>

        <div className="glass p-5 rounded-2xl">

          <div className="flex justify-between items-start">
            <p className="text-xs text-gray-500">
              Email Available
            </p>

            <Mail size={19} className="text-emerald-400" />
          </div>

          <h2 className="text-3xl font-semibold mt-4 text-emerald-400">
            {loading ? "..." : emailSuppliers}
          </h2>

          <p className="text-xs text-gray-500 mt-2">
            Suppliers with email addresses
          </p>

        </div>

        <div className="glass p-5 rounded-2xl">

          <div className="flex justify-between items-start">
            <p className="text-xs text-gray-500">
              Email Not Available
            </p>

            <Building2 size={19} className="text-orange-400" />
          </div>

          <h2 className="text-3xl font-semibold mt-4 text-orange-400">
            {loading ? "..." : noEmailSuppliers}
          </h2>

          <p className="text-xs text-gray-500 mt-2">
            Suppliers without email addresses
          </p>

        </div>

      </section>

      {/* Supplier Directory */}
      <section className="glass rounded-2xl overflow-hidden">

        {/* Search and Filters */}
        <div className="p-5 border-b border-white/10 space-y-5">

          <div>
            <h2 className="text-lg font-semibold text-white">
              Supplier Directory
            </h2>

            <p className="text-xs text-gray-500 mt-1">
              View and manage your registered suppliers.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">

            <div className="relative flex-1">

              <Search
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                type="text"
                placeholder="Search by name, contact, email or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-sm text-white outline-none focus:border-white/30"
              />

            </div>

            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
              className="bg-[#111111] border border-white/10 rounded-xl px-4 py-3 text-sm text-gray-300 outline-none"
            >
              <option value="all">All Suppliers</option>
              <option value="with-email">With Email</option>
              <option value="without-email">Without Email</option>
            </select>

          </div>

        </div>

        {/* Supplier Table */}
        <div className="overflow-x-auto">

          <table className="w-full text-left min-w-max">

            <thead className="bg-white/5 text-xs uppercase tracking-widest text-gray-500">

              <tr>
                <th className="px-6 py-4">Supplier</th>
                <th className="px-6 py-4">Contact Person</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Address</th>
                <th className="px-6 py-4">Actions</th>
              </tr>

            </thead>

            <tbody className="divide-y divide-white/5">

              {loading ? (

                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center text-gray-400">
                    Loading suppliers...
                  </td>
                </tr>

              ) : filteredSuppliers.length > 0 ? (

                filteredSuppliers.map((supplier) => (

                  <tr
                    key={supplier.id}
                    className="hover:bg-white/5 transition"
                  >

                    <td className="px-6 py-5">
                      <p className="text-sm font-medium text-white">
                        {supplier.name}
                      </p>
                    </td>

                    <td className="px-6 py-5 text-sm text-gray-300">
                      {supplier.contact_person}
                    </td>

                    <td className="px-6 py-5 text-sm text-gray-400">
                      {supplier.phone_number}
                    </td>

                    <td className="px-6 py-5 text-sm text-gray-400">
                      {supplier.email || "Not provided"}
                    </td>

                    <td className="px-6 py-5 text-sm text-gray-400">
                      {supplier.address}
                    </td>

                    <td className="px-6 py-5">

                      <div className="flex items-center gap-3">

                        <button
                          onClick={() => setSelectedSupplier(supplier)}
                          title="View supplier"
                          className="text-gray-500 hover:text-white transition"
                        >
                          <Eye size={16} />
                        </button>

                        {isOwner && (
                          <>
                            <button
                              onClick={() => handleEdit(supplier)}
                              title="Edit supplier"
                              className="text-gray-500 hover:text-white transition"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              onClick={() => handleDelete(supplier.id)}
                              title="Delete supplier"
                              disabled={deletingId === supplier.id}
                              className="text-gray-500 hover:text-red-400 transition disabled:opacity-40"
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}

                      </div>

                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">

                    <Truck
                      size={30}
                      className="mx-auto text-gray-600 mb-3"
                    />

                    <p className="text-sm text-gray-400">
                      {pageError
                        ? "Suppliers could not be loaded."
                        : "No suppliers found."}
                    </p>

                    <p className="text-xs text-gray-600 mt-1">
                      Try changing your search or filter.
                    </p>

                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

        {/* Table Footer */}
        <div className="px-6 py-4 border-t border-white/10">

          <p className="text-xs text-gray-500">
            Showing {filteredSuppliers.length} of {totalSuppliers} suppliers
          </p>

        </div>

      </section>

      {/* Add / Edit Supplier Modal */}
      {showModal && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">

          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#101010] border border-white/10 rounded-2xl shadow-2xl">

            <div className="flex justify-between items-center p-6 border-b border-white/10">

              <div>
                <p className="font-mono text-xs tracking-widest text-gray-500 mb-2">
                  SUPPLIER MANAGEMENT
                </p>

                <h2 className="text-xl font-semibold text-white">
                  {editingId !== null ? "Edit Supplier" : "Add New Supplier"}
                </h2>
              </div>

              <button
                onClick={handleCloseModal}
                disabled={saving}
                className="text-gray-500 hover:text-white transition disabled:opacity-40"
              >
                <X size={20} />
              </button>

            </div>

            {/* Supplier Form */}
            <form
              onSubmit={handleSaveSupplier}
              className="p-6 space-y-5"
            >

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                {/* Supplier Name */}
                <div>
                  <label className="block text-xs text-gray-400 mb-2">
                    Supplier Name
                  </label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter supplier name"
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  />
                </div>

                {/* Contact Person */}
                <div>
                  <label className="block text-xs text-gray-400 mb-2">
                    Contact Person
                  </label>

                  <input
                    type="text"
                    name="contact_person"
                    value={formData.contact_person}
                    onChange={handleInputChange}
                    placeholder="Enter contact person"
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-xs text-gray-400 mb-2">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    name="phone_number"
                    value={formData.phone_number}
                    onChange={handleInputChange}
                    placeholder="Enter phone number"
                    maxLength={15}
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs text-gray-400 mb-2">
                    Email Address (Optional)
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="supplier@example.com"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  />
                </div>

                {/* Address */}
                <div className="sm:col-span-2">
                  <label className="block text-xs text-gray-400 mb-2">
                    Address
                  </label>

                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Enter complete supplier address"
                    rows={3}
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30 resize-none"
                  />
                </div>

              </div>

              {/* Error Message */}
              {formError && (
                <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                  {formError}
                </p>
              )}

              {/* Form Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">

                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={saving}
                  className="px-5 py-3 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/5 transition disabled:opacity-40"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-3 bg-white text-black rounded-xl text-sm font-semibold hover:bg-gray-200 transition disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                      ? "Save Changes"
                      : "Add Supplier"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

      {/* Supplier Details Modal */}
      {selectedSupplier && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">

          <div className="w-full max-w-lg bg-[#101010] border border-white/10 rounded-2xl shadow-2xl">

            <div className="flex justify-between items-center p-6 border-b border-white/10">

              <div>
                <p className="font-mono text-xs tracking-widest text-gray-500 mb-2">
                  SUPPLIER PROFILE
                </p>

                <h2 className="text-xl font-semibold text-white">
                  Supplier Details
                </h2>
              </div>

              <button
                onClick={() => setSelectedSupplier(null)}
                className="text-gray-500 hover:text-white transition"
              >
                <X size={20} />
              </button>

            </div>

            <div className="p-6 space-y-5">

              <div>
                <h3 className="text-2xl font-serif italic text-white">
                  {selectedSupplier.name}
                </h3>

                <p className="text-xs text-gray-500 mt-2">
                  Registered supplier
                </p>
              </div>

              <div className="space-y-4">

                <div className="flex items-center gap-3">
                  <Users size={17} className="text-gray-500" />

                  <div>
                    <p className="text-xs text-gray-500">
                      Contact Person
                    </p>

                    <p className="text-sm text-gray-200 mt-1">
                      {selectedSupplier.contact_person}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone size={17} className="text-gray-500" />

                  <div>
                    <p className="text-xs text-gray-500">
                      Phone Number
                    </p>

                    <p className="text-sm text-gray-200 mt-1">
                      {selectedSupplier.phone_number}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Mail size={17} className="text-gray-500" />

                  <div>
                    <p className="text-xs text-gray-500">
                      Email Address
                    </p>

                    <p className="text-sm text-gray-200 mt-1">
                      {selectedSupplier.email || "Not provided"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin size={17} className="text-gray-500" />

                  <div>
                    <p className="text-xs text-gray-500">
                      Address
                    </p>

                    <p className="text-sm text-gray-200 mt-1">
                      {selectedSupplier.address}
                    </p>
                  </div>
                </div>

              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">

                {isOwner && (
                  <button
                    onClick={() => handleEdit(selectedSupplier)}
                    className="flex items-center gap-2 px-4 py-3 bg-white text-black rounded-xl text-sm font-semibold hover:bg-gray-200 transition"
                  >
                    <Pencil size={15} />
                    Edit Supplier
                  </button>
                )}

                <button
                  onClick={() => setSelectedSupplier(null)}
                  className="px-4 py-3 text-sm text-gray-400 hover:text-white transition"
                >
                  Close
                </button>

              </div>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default Suppliers;
