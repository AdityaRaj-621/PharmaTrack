
import { useState, useEffect, useCallback } from "react";

import {
  Search,
  Plus,
  Boxes,
  AlertTriangle,
  Clock,
  Package,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";

const initialForm = {
  medicine: "",
  batchNumber: "",
  expiryDate: "",
  quantity: "",
  purchasePrice: "",
  sellingPrice: "",
  supplier: "",
};

function getListData(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  throw new Error("Unexpected API response format.");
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

function Inventory() {
  const { isOwner } = useAuth();
  // Backend data
  const [batches, setBatches] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [suppliers, setSuppliers] = useState([]);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  // Errors
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Search and filters
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  // Form data
  const [formData, setFormData] = useState(initialForm);

  // --------------------------------
  // Fetch Batches, Medicines, Suppliers
  // --------------------------------

  const fetchInventoryData = useCallback(async () => {
    try {
      setLoading(true);
      setPageError("");

      const [
        batchesResponse,
        medicinesResponse,
        suppliersResponse,
      ] = await Promise.all([
        axiosInstance.get("batches/"),
        axiosInstance.get("medicines/"),
        axiosInstance.get("suppliers/"),
      ]);

      setBatches(getListData(batchesResponse.data));
      setMedicines(getListData(medicinesResponse.data));
      setSuppliers(getListData(suppliersResponse.data));

    } catch (error) {
      console.error("Inventory Fetch Error:", error);

      setPageError(
        getApiErrorMessage(
          error,
          "Unable to load inventory data."
        )
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([
      axiosInstance.get("batches/"),
      axiosInstance.get("medicines/"),
      axiosInstance.get("suppliers/"),
    ])
      .then(([batchesResponse, medicinesResponse, suppliersResponse]) => {
        if (!active) return;
        setBatches(getListData(batchesResponse.data));
        setMedicines(getListData(medicinesResponse.data));
        setSuppliers(getListData(suppliersResponse.data));
        setPageError("");
      })
      .catch((error) => {
        if (!active) return;
        console.error("Inventory Fetch Error:", error);
        setPageError(
          getApiErrorMessage(error, "Unable to load inventory data.")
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
  // Get Medicine and Supplier Names
  // --------------------------------

  const getMedicineName = (medicineValue) => {
    if (medicineValue && typeof medicineValue === "object") {
      return medicineValue.name || "Unknown Medicine";
    }

    const medicine = medicines.find(
      (item) => String(item.id) === String(medicineValue)
    );

    return medicine
      ? medicine.name
      : `Medicine #${medicineValue}`;
  };

  const getSupplierName = (supplierValue) => {
    if (supplierValue && typeof supplierValue === "object") {
      return supplierValue.name || "Unknown Supplier";
    }

    const supplier = suppliers.find(
      (item) => String(item.id) === String(supplierValue)
    );

    return supplier
      ? supplier.name
      : `Supplier #${supplierValue}`;
  };

  // --------------------------------
  // Calculate Batch Status
  // --------------------------------

  const getBatchStatus = (batch) => {
    const qty = Number(batch.quantity);

    if (qty === 0) {
      return "Out of Stock";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiry = new Date(
      `${batch.expiry_date}T00:00:00`
    );

    const difference = Math.ceil(
      (expiry - today) / (1000 * 60 * 60 * 24)
    );

    if (difference < 0) {
      return "Expired";
    }

    if (difference <= 30) {
      return "Expiring Soon";
    }

    if (qty < 20) {
      return "Low Stock";
    }

    return "Healthy";
  };

  // --------------------------------
  // Dashboard Calculations
  // --------------------------------

  const totalBatches = batches.length;

  const totalUnits = batches.reduce(
    (total, batch) => total + Number(batch.quantity),
    0
  );

  const expiredBatches = batches.filter(
    (batch) => getBatchStatus(batch) === "Expired"
  ).length;

  const expiringBatches = batches.filter(
    (batch) => getBatchStatus(batch) === "Expiring Soon"
  ).length;

  const lowStockBatches = batches.filter(
    (batch) => Number(batch.quantity) > 0 && Number(batch.quantity) < 20
  ).length;

  // --------------------------------
  // Search and Filter
  // --------------------------------

  const filteredBatches = batches.filter((batch) => {
    const medicineName = getMedicineName(batch.medicine);
    const supplierName = getSupplierName(batch.supplier);

    const matchesSearch =
      medicineName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      batch.batch_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplierName.toLowerCase().includes(searchTerm.toLowerCase());

    const status = getBatchStatus(batch);

    let matchesFilter = true;

    if (activeFilter === "expired") {
      matchesFilter = status === "Expired";
    } else if (activeFilter === "expiring") {
      matchesFilter = status === "Expiring Soon";
    } else if (activeFilter === "low") {
      matchesFilter = Number(batch.quantity) > 0 && Number(batch.quantity) < 20;
    }

    return matchesSearch && matchesFilter;
  });

  // --------------------------------
  // Handle Form Input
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
  // Open Add Modal
  // --------------------------------

  const handleAddBatch = () => {
    resetForm();
    setShowModal(true);
  };

  // --------------------------------
  // Open Edit Modal
  // --------------------------------

  const handleEdit = (batch) => {
    const medicineId =
      typeof batch.medicine === "object"
        ? batch.medicine.id
        : batch.medicine;

    const supplierId =
      typeof batch.supplier === "object"
        ? batch.supplier.id
        : batch.supplier;

    setFormData({
      medicine: String(medicineId),
      batchNumber: batch.batch_number,
      expiryDate: batch.expiry_date,
      quantity: String(batch.quantity),
      purchasePrice: String(batch.purchase_price),
      sellingPrice: String(batch.selling_price),
      supplier: String(supplierId),
    });

    setEditingId(batch.id);
    setFormError("");
    setShowModal(true);
  };

  // --------------------------------
  // Save Batch
  // --------------------------------

  const handleSaveBatch = async (e) => {
    e.preventDefault();

    const {
      medicine,
      batchNumber,
      expiryDate,
      quantity,
      purchasePrice,
      sellingPrice,
      supplier,
    } = formData;

    // Required field validation
    if (
      !medicine ||
      !supplier ||
      !batchNumber.trim() ||
      !expiryDate ||
      quantity === "" ||
      purchasePrice === "" ||
      sellingPrice === ""
    ) {
      setFormError("Please fill in all fields.");
      return;
    }

    const quantityValue = Number(quantity);
    const purchasePriceValue = Number(purchasePrice);
    const sellingPriceValue = Number(sellingPrice);

    // Numeric validation
    if (
      !Number.isInteger(quantityValue) ||
      quantityValue < 0 ||
      !Number.isFinite(purchasePriceValue) ||
      purchasePriceValue < 0 ||
      !Number.isFinite(sellingPriceValue) ||
      sellingPriceValue < 0
    ) {
      setFormError(
        "Enter valid non-negative stock and price values. Quantity must be a whole number."
      );
      return;
    }

    // Selling price validation
    if (sellingPriceValue < purchasePriceValue) {
      setFormError(
        "Selling price cannot be lower than purchase price."
      );
      return;
    }

    // Duplicate batch number validation
    const duplicate = batches.some(
      (batch) =>
        batch.batch_number.toLowerCase() ===
          batchNumber.trim().toLowerCase() &&
        String(batch.id) !== String(editingId)
    );

    if (duplicate) {
      setFormError(
        "A batch with this batch number already exists."
      );
      return;
    }

    // Django serializer field names
    const payload = {
      medicine: Number(medicine),
      supplier: Number(supplier),
      batch_number: batchNumber.trim(),
      expiry_date: expiryDate,
      quantity: quantityValue,
      purchase_price: purchasePrice,
      selling_price: sellingPrice,
    };

    try {
      setSaving(true);
      setFormError("");

      // Update batch
      if (editingId !== null) {
        await axiosInstance.patch(
          `batches/${editingId}/`,
          payload
        );
      }

      // Create batch
      else {
        await axiosInstance.post(
          "batches/",
          payload
        );
      }

      // Refresh data from backend
      await fetchInventoryData();

      resetForm();
      setShowModal(false);

    } catch (error) {
      console.error("Save Batch Error:", error);

      setFormError(
        getApiErrorMessage(
          error,
          "Unable to save batch."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------
  // Delete Batch
  // --------------------------------

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this batch?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setPageError("");

      await axiosInstance.delete(`batches/${id}/`);

      await fetchInventoryData();

    } catch (error) {
      console.error("Delete Batch Error:", error);

      setPageError(
        getApiErrorMessage(
          error,
          "Unable to delete batch."
        )
      );
    } finally {
      setDeletingId(null);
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
  // Status Styling
  // --------------------------------

  const getStatusStyle = (status) => {
    if (status === "Expired") {
      return "bg-red-500/10 text-red-400 border-red-500/20";
    }

    if (status === "Expiring Soon") {
      return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
    }

    if (status === "Low Stock" || status === "Out of Stock") {
      return "bg-orange-500/10 text-orange-400 border-orange-500/20";
    }

    return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
  };

  // --------------------------------
  // UI
  // --------------------------------

  return (
    <div className="space-y-8 animate-entry">

      {/* Page Heading */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-5">

        <div>
          <p className="font-mono text-[10px] tracking-[0.3em] text-gray-500 mb-3">
            INVENTORY MANAGEMENT / STOCK CONTROL
          </p>

          <h1 className="font-serif text-4xl italic text-white">
            Inventory
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Monitor medicine batches, stock levels and expiry dates.
          </p>
        </div>

        {isOwner && (
          <button
            onClick={handleAddBatch}
            className="flex items-center justify-center gap-2 px-5 py-3 bg-white text-black rounded-xl text-sm font-semibold hover:bg-gray-200 transition"
          >
            <Plus size={17} />
            Add Batch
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

      {/* Statistics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        <div className="glass p-5 rounded-2xl">
          <div className="flex justify-between items-start">
            <p className="text-xs text-gray-500">Total Batches</p>
            <Boxes size={18} className="text-gray-400" />
          </div>

          <h2 className="text-3xl font-semibold mt-4">
            {loading ? "..." : totalBatches}
          </h2>

          <p className="text-xs text-gray-500 mt-2">
            Registered batches
          </p>
        </div>

        <div className="glass p-5 rounded-2xl">
          <div className="flex justify-between items-start">
            <p className="text-xs text-gray-500">Total Units</p>
            <Package size={18} className="text-gray-400" />
          </div>

          <h2 className="text-3xl font-semibold mt-4">
            {loading ? "..." : totalUnits}
          </h2>

          <p className="text-xs text-gray-500 mt-2">
            Available stock units
          </p>
        </div>

        <div className="glass p-5 rounded-2xl">
          <div className="flex justify-between items-start">
            <p className="text-xs text-gray-500">Expiring Soon</p>
            <Clock size={18} className="text-yellow-400" />
          </div>

          <h2 className="text-3xl font-semibold mt-4 text-yellow-400">
            {loading ? "..." : expiringBatches}
          </h2>

          <p className="text-xs text-gray-500 mt-2">
            Within 30 days
          </p>
        </div>

        <div className="glass p-5 rounded-2xl">
          <div className="flex justify-between items-start">
            <p className="text-xs text-gray-500">Expired / Low Stock</p>
            <AlertTriangle size={18} className="text-red-400" />
          </div>

          <h2 className="text-3xl font-semibold mt-4 text-red-400">
            {loading ? "..." : expiredBatches + lowStockBatches}
          </h2>

          <p className="text-xs text-gray-500 mt-2">
            Requires attention
          </p>
        </div>

      </section>

      {/* Inventory Table */}
      <section className="glass rounded-2xl overflow-hidden">

        <div className="p-5 border-b border-white/10 space-y-5">

          <div>
            <h2 className="text-lg font-semibold">
              Medicine Batches
            </h2>

            <p className="text-xs text-gray-500 mt-1">
              Manage and monitor your current stock.
            </p>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row gap-3">

            <div className="relative flex-1">

              <Search
                size={17}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />

              <input
                type="text"
                placeholder="Search medicine, batch or supplier..."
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
              <option value="all">All Batches</option>
              <option value="expired">Expired</option>
              <option value="expiring">Expiring Soon</option>
              <option value="low">Low Stock</option>
            </select>

          </div>

        </div>

        {/* Table */}
        <div className="overflow-x-auto">

          <table className="w-full text-left min-w-max">

            <thead className="bg-white/5 text-[10px] uppercase tracking-widest text-gray-500">
              <tr>
                <th className="px-6 py-4">Medicine</th>
                <th className="px-6 py-4">Batch Number</th>
                <th className="px-6 py-4">Expiry Date</th>
                <th className="px-6 py-4">Quantity</th>
                <th className="px-6 py-4">Purchase Price</th>
                <th className="px-6 py-4">Selling Price</th>
                <th className="px-6 py-4">Status</th>
                {isOwner && <th className="px-6 py-4">Actions</th>}
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">

              {loading ? (

                <tr>
                  <td colSpan={isOwner ? 8 : 7} className="px-6 py-16 text-center text-gray-400">
                    Loading inventory...
                  </td>
                </tr>

              ) : filteredBatches.length > 0 ? (

                filteredBatches.map((batch) => {
                  const status = getBatchStatus(batch);

                  return (
                    <tr
                      key={batch.id}
                      className="hover:bg-white/5 transition"
                    >

                      <td className="px-6 py-5">
                        <p className="text-sm font-medium text-white">
                          {getMedicineName(batch.medicine)}
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                          {getSupplierName(batch.supplier)}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-sm text-gray-400">
                        {batch.batch_number}
                      </td>

                      <td className="px-6 py-5 text-sm text-gray-400">
                        {new Date(
                          `${batch.expiry_date}T00:00:00`
                        ).toLocaleDateString("en-IN")}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`text-sm ${
                            Number(batch.quantity) < 20
                              ? "text-orange-400"
                              : "text-gray-300"
                          }`}
                        >
                          {batch.quantity} units
                        </span>
                      </td>

                      <td className="px-6 py-5 text-sm text-gray-400">
                        ₹{batch.purchase_price}
                      </td>

                      <td className="px-6 py-5 text-sm text-gray-300">
                        ₹{batch.selling_price}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`px-3 py-1.5 rounded-full border text-[10px] font-medium whitespace-nowrap ${getStatusStyle(status)}`}
                        >
                          {status}
                        </span>
                      </td>

                      {isOwner && (
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">

                            <button
                              onClick={() => handleEdit(batch)}
                              title="Edit batch"
                              className="text-gray-500 hover:text-white transition"
                            >
                              <Pencil size={16} />
                            </button>

                            <button
                              onClick={() => handleDelete(batch.id)}
                              title="Delete batch"
                              disabled={deletingId === batch.id}
                              className="text-gray-500 hover:text-red-400 transition disabled:opacity-40"
                            >
                              <Trash2 size={16} />
                            </button>

                          </div>
                        </td>
                      )}

                    </tr>
                  );
                })

              ) : (

                <tr>
                  <td colSpan={isOwner ? 8 : 7} className="px-6 py-16 text-center">

                    <Package
                      size={30}
                      className="mx-auto text-gray-600 mb-3"
                    />

                    <p className="text-sm text-gray-400">
                      {pageError
                        ? "Inventory could not be loaded."
                        : "No inventory batches found."}
                    </p>

                    <p className="text-xs text-gray-600 mt-1">
                      Try changing your search or filters.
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
            Showing {filteredBatches.length} of {totalBatches} batches
          </p>
        </div>

      </section>

      {/* Add / Edit Batch Modal */}
      {showModal && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">

          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#101010] border border-white/10 rounded-2xl shadow-2xl">

            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-white/10">

              <div>
                <p className="font-mono text-[10px] tracking-[0.25em] text-gray-500 mb-2">
                  INVENTORY MANAGEMENT
                </p>

                <h2 className="text-xl font-semibold text-white">
                  {editingId !== null ? "Edit Batch" : "Add New Batch"}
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

            {/* Modal Form */}
            <form
              onSubmit={handleSaveBatch}
              className="p-6 space-y-5"
            >

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                {/* Medicine Dropdown */}
                <div>
                  <label className="block text-xs text-gray-400 mb-2">
                    Medicine Name
                  </label>

                  <select
                    name="medicine"
                    value={formData.medicine}
                    onChange={handleInputChange}
                    required
                    className="w-full bg-[#181818] border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  >
                    <option value="">Select medicine</option>

                    {medicines.map((medicine) => (
                      <option
                        key={medicine.id}
                        value={medicine.id}
                      >
                        {medicine.name} - {medicine.strength}
                      </option>
                    ))}
                  </select>

                  {medicines.length === 0 && (
                    <p className="text-xs text-yellow-400 mt-2">
                      Add a medicine before creating a batch.
                    </p>
                  )}
                </div>

                {/* Batch Number */}
                <div>
                  <label className="block text-xs text-gray-400 mb-2">
                    Batch Number
                  </label>

                  <input
                    type="text"
                    name="batchNumber"
                    value={formData.batchNumber}
                    onChange={handleInputChange}
                    placeholder="Enter batch number"
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  />
                </div>

                {/* Expiry Date */}
                <div>
                  <label className="block text-xs text-gray-400 mb-2">
                    Expiry Date
                  </label>

                  <input
                    type="date"
                    name="expiryDate"
                    value={formData.expiryDate}
                    onChange={handleInputChange}
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  />
                </div>

                {/* Quantity */}
                <div>
                  <label className="block text-xs text-gray-400 mb-2">
                    Quantity
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="1"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    placeholder="Enter quantity"
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  />
                </div>

                {/* Purchase Price */}
                <div>
                  <label className="block text-xs text-gray-400 mb-2">
                    Purchase Price (₹)
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    name="purchasePrice"
                    value={formData.purchasePrice}
                    onChange={handleInputChange}
                    placeholder="Enter purchase price"
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  />
                </div>

                {/* Selling Price */}
                <div>
                  <label className="block text-xs text-gray-400 mb-2">
                    Selling Price (₹)
                  </label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    name="sellingPrice"
                    value={formData.sellingPrice}
                    onChange={handleInputChange}
                    placeholder="Enter selling price"
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  />
                </div>

                {/* Supplier Dropdown */}
                <div className="sm:col-span-2">
                  <label className="block text-xs text-gray-400 mb-2">
                    Supplier Name
                  </label>

                  <select
                    name="supplier"
                    value={formData.supplier}
                    onChange={handleInputChange}
                    required
                    className="w-full bg-[#181818] border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  >
                    <option value="">Select supplier</option>

                    {suppliers.map((supplier) => (
                      <option
                        key={supplier.id}
                        value={supplier.id}
                      >
                        {supplier.name}
                      </option>
                    ))}
                  </select>

                  {suppliers.length === 0 && (
                    <p className="text-xs text-yellow-400 mt-2">
                      Add a supplier before creating a batch.
                    </p>
                  )}
                </div>

              </div>

              {/* Validation Error */}
              {formError && (
                <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                  {formError}
                </p>
              )}

              {/* Form Actions */}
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
                  disabled={saving || medicines.length === 0 || suppliers.length === 0}
                  className="px-5 py-3 bg-white text-black rounded-xl text-sm font-semibold hover:bg-gray-200 transition disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                      ? "Save Changes"
                      : "Add Batch"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Inventory;
