import { useState, useEffect, useCallback } from "react";

import {
  Search,
  Plus,
  Pill,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";

function Medicines() {
  const { isOwner } = useAuth();
  // Modal state
  const [showModal, setShowModal] = useState(false);

  // Medicine being edited
  const [editingId, setEditingId] = useState(null);

  // Form error
  const [formError, setFormError] = useState("");

  // API loading states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Page error
  const [pageError, setPageError] = useState("");

  // Medicine data
  const [medicines, setMedicines] = useState([]);

  // Form data
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    strength: "",
    manufacturer: "",
    unit: "",
  });

  // Search
  const [searchTerm, setSearchTerm] = useState("");

  // --------------------------------
  // Fetch Medicines from Backend
  // --------------------------------

  const fetchMedicines = useCallback(async () => {
    try {
      setLoading(true);
      setPageError("");

      const response = await axiosInstance.get("medicines/");

      // Supports both normal DRF lists and paginated responses
      const data = response.data;

      if (Array.isArray(data)) {
        setMedicines(data);
      } else if (Array.isArray(data.results)) {
        setMedicines(data.results);
      } else {
        throw new Error("Unexpected medicines API response.");
      }
    } catch (error) {
      console.error("Fetch Medicines Error:", error);

      setPageError(
        getApiErrorMessage(error, "Unable to load medicines.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    axiosInstance
      .get("medicines/")
      .then((response) => {
        if (!active) return;
        const data = response.data;

        if (Array.isArray(data)) {
          setMedicines(data);
        } else if (Array.isArray(data.results)) {
          setMedicines(data.results);
        } else {
          throw new Error("Unexpected medicines API response.");
        }
        setPageError("");
      })
      .catch((error) => {
        if (!active) return;
        console.error("Fetch Medicines Error:", error);
        setPageError(
          getApiErrorMessage(error, "Unable to load medicines.")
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
  // API Error Handler
  // --------------------------------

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

  // --------------------------------
  // Search Medicines
  // --------------------------------

  const filteredMedicines = medicines.filter((medicine) =>
    medicine.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --------------------------------
  // Calculate Categories
  // --------------------------------

  const totalCategories = new Set(
    medicines.map((medicine) => medicine.category.toLowerCase())
  ).size;

  // --------------------------------
  // Handle Input Changes
  // --------------------------------

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));

    setFormError("");
  };

  // --------------------------------
  // Reset Form
  // --------------------------------

  const resetForm = () => {
    setFormData({
      name: "",
      category: "",
      strength: "",
      manufacturer: "",
      unit: "",
    });

    setEditingId(null);
    setFormError("");
  };

  // --------------------------------
  // Open Add Medicine Modal
  // --------------------------------

  const handleOpenAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  // --------------------------------
  // Open Edit Medicine Modal
  // --------------------------------

  const handleEdit = (medicine) => {
    setFormData({
      name: medicine.name,
      category: medicine.category,
      strength: medicine.strength,
      manufacturer: medicine.manufacturer,
      unit: medicine.unit,
    });

    setEditingId(medicine.id);
    setFormError("");
    setShowModal(true);
  };

  // --------------------------------
  // Add or Update Medicine
  // --------------------------------

  const handleSaveMedicine = async (e) => {
    e.preventDefault();

    const cleanedData = {
      name: formData.name.trim(),
      category: formData.category.trim(),
      strength: formData.strength.trim(),
      manufacturer: formData.manufacturer.trim(),
      unit: formData.unit.trim(),
    };

    // Check empty fields
    const emptyField = Object.values(cleanedData).some(
      (value) => value === ""
    );

    if (emptyField) {
      setFormError("Please fill in all the fields.");
      return;
    }

    // Check duplicate medicine
    const duplicateMedicine = medicines.some((medicine) => {
      const isSameMedicine =
        medicine.name.toLowerCase() === cleanedData.name.toLowerCase() &&
        medicine.strength.toLowerCase() === cleanedData.strength.toLowerCase() &&
        medicine.manufacturer.toLowerCase() ===
          cleanedData.manufacturer.toLowerCase();

      return isSameMedicine && medicine.id !== editingId;
    });

    if (duplicateMedicine) {
      setFormError(
        "This medicine with the same strength and manufacturer already exists."
      );
      return;
    }

    try {
      setSaving(true);
      setFormError("");

      // Update existing medicine
      if (editingId !== null) {
        await axiosInstance.patch(
          `medicines/${editingId}/`,
          cleanedData
        );
      }

      // Add new medicine
      else {
        await axiosInstance.post("medicines/", cleanedData);
      }

      // Refresh medicines from database
      await fetchMedicines();

      // Close modal
      resetForm();
      setShowModal(false);
    } catch (error) {
      console.error("Save Medicine Error:", error);

      setFormError(
        getApiErrorMessage(error, "Unable to save medicine.")
      );
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------
  // Close Modal
  // --------------------------------

  const handleCloseModal = () => {
    if (saving) return;

    resetForm();
    setShowModal(false);
  };

  // --------------------------------
  // Delete Medicine
  // --------------------------------

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this medicine?"
    );

    if (!confirmDelete) return;

    try {
      setDeletingId(id);
      setPageError("");

      await axiosInstance.delete(`medicines/${id}/`);

      // Refresh medicines from database
      await fetchMedicines();
    } catch (error) {
      console.error("Delete Medicine Error:", error);

      setPageError(
        getApiErrorMessage(error, "Unable to delete medicine.")
      );
    } finally {
      setDeletingId(null);
    }
  };

  // --------------------------------
  // UI
  // --------------------------------

  return (
    <div className="space-y-8 animate-entry">

      {/* Page Heading */}
      <section>
        <p className="font-mono text-[10px] tracking-[0.3em] text-gray-500 mb-3">
          INVENTORY / MEDICINE MANAGEMENT
        </p>

        <h2 className="font-serif italic text-5xl">
          Medicines.
        </h2>

        <p className="text-sm text-gray-400 mt-3">
          Manage and monitor all registered medicines in your store.
        </p>
      </section>

      {/* Actions */}
      <section className="flex items-center justify-between gap-4 flex-wrap">

        {/* Search */}
        <div className="glass flex items-center gap-3 px-4 py-3 rounded-xl w-full max-w-md">

          <Search size={18} className="text-gray-500" />

          <input
            type="text"
            placeholder="Search medicines..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-transparent outline-none text-sm text-white placeholder:text-gray-500 w-full"
          />

        </div>

        {/* Add Medicine */}
        {isOwner && (
          <button
            onClick={handleOpenAddModal}
            className="silver-btn flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold"
          >
            <Plus size={18} />
            Add Medicine
          </button>
        )}

      </section>

      {/* Page Error */}
      {pageError && (
        <div className="border border-red-500/20 bg-red-500/5 rounded-xl p-4">
          <p className="text-sm text-red-400">
            {pageError}
          </p>
        </div>
      )}

      {/* Medicine Statistics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-5">

        <div className="glass rounded-2xl p-5">

          <div className="flex items-center justify-between">

            <p className="font-mono text-[10px] tracking-widest text-gray-400">
              REGISTERED MEDICINES
            </p>

            <Pill size={18} className="text-gray-400" />

          </div>

          <h3 className="font-serif text-4xl mt-5">
            {loading ? "..." : medicines.length}
          </h3>

        </div>

        <div className="glass rounded-2xl p-5">

          <p className="font-mono text-[10px] tracking-widest text-gray-400">
            MEDICINE CATEGORIES
          </p>

          <h3 className="font-serif text-4xl mt-5">
            {loading ? "..." : totalCategories.toString().padStart(2, "0")}
          </h3>

        </div>

      </section>

      {/* Medicine Table */}
      <section className="glass rounded-2xl p-6">

        <div className="flex items-center justify-between mb-6">

          <div>
            <h3 className="font-serif text-2xl">
              All Medicines
            </h3>

            <p className="text-xs text-gray-500 mt-1">
              Complete list of registered medicines.
            </p>
          </div>

          <span className="font-mono text-xs text-gray-400">
            {filteredMedicines.length} RECORDS
          </span>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left">

            {/* Table Heading */}
            <thead>
              <tr className="border-b border-white/10 font-mono text-[10px] tracking-widest text-gray-500">

                <th className="py-4 pr-4">MEDICINE</th>
                <th className="py-4 pr-4">CATEGORY</th>
                <th className="py-4 pr-4">STRENGTH</th>
                <th className="py-4 pr-4">MANUFACTURER</th>
                <th className="py-4 pr-4">UNIT</th>
                {isOwner && <th className="py-4">ACTIONS</th>}

              </tr>
            </thead>

            {/* Table Body */}
            <tbody>

              {loading ? (

                <tr>
                  <td colSpan={isOwner ? 6 : 5} className="text-center py-16 text-gray-500">
                    Loading medicines...
                  </td>
                </tr>

              ) : filteredMedicines.length > 0 ? (

                filteredMedicines.map((medicine) => (

                  <tr
                    key={medicine.id}
                    className="border-b border-white/5 hover:bg-white/5 transition"
                  >

                    <td className="py-5 pr-4 text-sm font-medium">
                      {medicine.name}
                    </td>

                    <td className="py-5 pr-4 text-sm text-gray-400">
                      {medicine.category}
                    </td>

                    <td className="py-5 pr-4 text-sm text-gray-400">
                      {medicine.strength}
                    </td>

                    <td className="py-5 pr-4 text-sm text-gray-400">
                      {medicine.manufacturer}
                    </td>

                    <td className="py-5 pr-4 text-sm text-gray-400">
                      {medicine.unit}
                    </td>

                    {isOwner && (
                      <td className="py-5">

                        <div className="flex items-center gap-3">

                          <button
                            title="Edit medicine"
                            onClick={() => handleEdit(medicine)}
                            className="text-gray-400 hover:text-white transition"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            title="Delete medicine"
                            onClick={() => handleDelete(medicine.id)}
                            disabled={deletingId === medicine.id}
                            className="text-gray-400 hover:text-red-400 transition disabled:opacity-40"
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>

                      </td>
                    )}

                  </tr>

                ))

              ) : (

                <tr>
                  <td
                    colSpan={isOwner ? 6 : 5}
                    className="text-center py-16 text-gray-500"
                  >

                    <Pill size={32} className="mx-auto mb-4 opacity-50" />

                    <p className="text-sm">
                      {pageError
                        ? "Medicines could not be loaded."
                        : "No medicines found."}
                    </p>

                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </section>

      {/* Add / Edit Medicine Modal */}
      {showModal && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">

          <div className="glass w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl p-7 animate-entry">

            {/* Modal Header */}
            <div className="flex items-center justify-between mb-8">

              <div>
                <p className="font-mono text-[10px] tracking-[0.3em] text-gray-500 mb-2">
                  MEDICINE MANAGEMENT
                </p>

                <h2 className="font-serif italic text-3xl">
                  {editingId !== null ? "Edit Medicine." : "Add Medicine."}
                </h2>
              </div>

              <button
                onClick={handleCloseModal}
                disabled={saving}
                className="text-gray-400 hover:text-white disabled:opacity-40"
              >
                <X size={22} />
              </button>

            </div>

            {/* Medicine Form */}
            <form onSubmit={handleSaveMedicine} className="space-y-5">

              {/* Medicine Name */}
              <div>
                <label className="block text-xs text-gray-400 mb-2">
                  Medicine Name
                </label>

                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Paracetamol"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full glass rounded-lg px-4 py-3 text-sm outline-none focus:border-white/30"
                  required
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs text-gray-400 mb-2">
                  Category
                </label>

                <input
                  type="text"
                  name="category"
                  placeholder="e.g. Tablets"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full glass rounded-lg px-4 py-3 text-sm outline-none focus:border-white/30"
                  required
                />
              </div>

              {/* Strength */}
              <div>
                <label className="block text-xs text-gray-400 mb-2">
                  Strength
                </label>

                <input
                  type="text"
                  name="strength"
                  placeholder="e.g. 500mg"
                  value={formData.strength}
                  onChange={handleInputChange}
                  className="w-full glass rounded-lg px-4 py-3 text-sm outline-none focus:border-white/30"
                  required
                />
              </div>

              {/* Manufacturer */}
              <div>
                <label className="block text-xs text-gray-400 mb-2">
                  Manufacturer
                </label>

                <input
                  type="text"
                  name="manufacturer"
                  placeholder="e.g. ABC Pharma"
                  value={formData.manufacturer}
                  onChange={handleInputChange}
                  className="w-full glass rounded-lg px-4 py-3 text-sm outline-none focus:border-white/30"
                  required
                />
              </div>

              {/* Unit */}
              <div>
                <label className="block text-xs text-gray-400 mb-2">
                  Unit
                </label>

                <input
                  type="text"
                  name="unit"
                  placeholder="e.g. Strip of 10"
                  value={formData.unit}
                  onChange={handleInputChange}
                  className="w-full glass rounded-lg px-4 py-3 text-sm outline-none focus:border-white/30"
                  required
                />
              </div>

              {/* Validation Error */}
              {formError && (
                <p className="text-sm text-red-400">
                  {formError}
                </p>
              )}

              {/* Buttons */}
              <div className="flex justify-end gap-3 pt-4">

                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={saving}
                  className="px-5 py-3 rounded-lg border border-white/10 text-sm text-gray-400 hover:text-white disabled:opacity-40"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="silver-btn px-5 py-3 rounded-lg text-sm font-semibold disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                      ? "Update Medicine"
                      : "Save Medicine"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Medicines;