
import { useState } from "react";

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
  CalendarDays,
  IndianRupee,
} from "lucide-react";


function Inventory() {

  // Sample inventory data
  const [batches, setBatches] = useState([
    {
      id: 1,
      medicine: "Paracetamol",
      batchNumber: "PCM101",
      expiryDate: "2027-05-20",
      quantity: 120,
      purchasePrice: 20,
      sellingPrice: 35,
      supplier: "ABC Pharmaceuticals",
    },
    {
      id: 2,
      medicine: "Crocin",
      batchNumber: "CRC202",
      expiryDate: "2027-01-15",
      quantity: 8,
      purchasePrice: 25,
      sellingPrice: 40,
      supplier: "MedPlus Distributors",
    },
    {
      id: 3,
      medicine: "Azithromycin",
      batchNumber: "AZT303",
      expiryDate: "2026-11-10",
      quantity: 45,
      purchasePrice: 50,
      sellingPrice: 75,
      supplier: "ABC Pharmaceuticals",
    },
    {
      id: 4,
      medicine: "Cetirizine",
      batchNumber: "CTZ404",
      expiryDate: "2027-02-12",
      quantity: 5,
      purchasePrice: 10,
      sellingPrice: 20,
      supplier: "HealthCare Supplies",
    },
  ]);


  // Modal and form states
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");


  // Form data
  const initialForm = {
    medicine: "",
    batchNumber: "",
    expiryDate: "",
    quantity: "",
    purchasePrice: "",
    sellingPrice: "",
    supplier: "",
  };

  const [formData, setFormData] = useState(initialForm);


  // Calculate batch status
  const getBatchStatus = (batch) => {

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiry = new Date(batch.expiryDate + "T00:00:00");

    const difference = Math.ceil(
      (expiry - today) / (1000 * 60 * 60 * 24)
    );

    if (difference < 0) {
      return "Expired";
    }

    if (difference <= 90) {
      return "Expiring Soon";
    }

    if (Number(batch.quantity) <= 10) {
      return "Low Stock";
    }

    return "Healthy";
  };


  // Dashboard calculations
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
    (batch) => Number(batch.quantity) <= 10
  ).length;


  // Search and filter
  const filteredBatches = batches.filter((batch) => {

    const matchesSearch =
      batch.medicine.toLowerCase().includes(searchTerm.toLowerCase()) ||
      batch.batchNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      batch.supplier.toLowerCase().includes(searchTerm.toLowerCase());

    const status = getBatchStatus(batch);

    let matchesFilter = true;

    if (activeFilter === "expired") {
      matchesFilter = status === "Expired";
    } else if (activeFilter === "expiring") {
      matchesFilter = status === "Expiring Soon";
    } else if (activeFilter === "low") {
      matchesFilter = Number(batch.quantity) <= 10;
    }

    return matchesSearch && matchesFilter;
  });


  // Handle form input
  const handleInputChange = (e) => {

    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });

    setFormError("");
  };


  // Reset form
  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
    setFormError("");
  };


  // Open add modal
  const handleAddBatch = () => {
    resetForm();
    setShowModal(true);
  };


  // Open edit modal
  const handleEdit = (batch) => {

    setFormData({
      medicine: batch.medicine,
      batchNumber: batch.batchNumber,
      expiryDate: batch.expiryDate,
      quantity: String(batch.quantity),
      purchasePrice: String(batch.purchasePrice),
      sellingPrice: String(batch.sellingPrice),
      supplier: batch.supplier,
    });

    setEditingId(batch.id);
    setShowModal(true);
  };


  // Save batch
  const handleSaveBatch = (e) => {

    e.preventDefault();

    const cleanedData = {
      medicine: formData.medicine.trim(),
      batchNumber: formData.batchNumber.trim(),
      expiryDate: formData.expiryDate,
      quantity: Number(formData.quantity),
      purchasePrice: Number(formData.purchasePrice),
      sellingPrice: Number(formData.sellingPrice),
      supplier: formData.supplier.trim(),
    };


    // Required field validation
    if (
      !cleanedData.medicine ||
      !cleanedData.batchNumber ||
      !cleanedData.expiryDate ||
      !cleanedData.supplier ||
      formData.quantity === "" ||
      formData.purchasePrice === "" ||
      formData.sellingPrice === ""
    ) {
      setFormError("Please fill in all fields.");
      return;
    }


    // Numeric validation
    if (
      !Number.isInteger(cleanedData.quantity) ||
      cleanedData.quantity < 0 ||
      cleanedData.purchasePrice < 0 ||
      cleanedData.sellingPrice < 0
    ) {
      setFormError("Enter valid non-negative stock and price values. Quantity must be a whole number.");
      return;
    }


    // Selling price validation
    if (cleanedData.sellingPrice < cleanedData.purchasePrice) {
      setFormError("Selling price cannot be lower than purchase price.");
      return;
    }


    // Duplicate batch number validation
    const duplicate = batches.some(
      (batch) =>
        batch.batchNumber.toLowerCase() ===
          cleanedData.batchNumber.toLowerCase() &&
        batch.id !== editingId
    );

    if (duplicate) {
      setFormError("A batch with this batch number already exists.");
      return;
    }


    // Update existing batch
    if (editingId !== null) {

      setBatches((previousBatches) =>
        previousBatches.map((batch) =>
          batch.id === editingId
            ? { ...cleanedData, id: editingId }
            : batch
        )
      );

    } else {

      // Add new batch
      const newBatch = {
        ...cleanedData,
        id: Date.now(),
      };

      setBatches((previousBatches) => [
        ...previousBatches,
        newBatch,
      ]);
    }


    resetForm();
    setShowModal(false);
  };


  // Delete batch
  const handleDelete = (id) => {

    const confirmed = window.confirm(
      "Are you sure you want to delete this batch?"
    );

    if (confirmed) {
      setBatches((previousBatches) =>
        previousBatches.filter((batch) => batch.id !== id)
      );
    }
  };


  // Close modal
  const handleCloseModal = () => {
    resetForm();
    setShowModal(false);
  };


  // Status styling
  const getStatusStyle = (status) => {

    if (status === "Expired") {
      return "bg-red-500/10 text-red-400 border-red-500/20";
    }

    if (status === "Expiring Soon") {
      return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";
    }

    if (status === "Low Stock") {
      return "bg-orange-500/10 text-orange-400 border-orange-500/20";
    }

    return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
  };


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

        <button
          onClick={handleAddBatch}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-white text-black rounded-xl text-sm font-semibold hover:bg-gray-200 transition"
        >
          <Plus size={17} />
          Add Batch
        </button>

      </section>


      {/* Statistics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        <div className="glass p-5 rounded-2xl">
          <div className="flex justify-between items-start">
            <p className="text-xs text-gray-500">Total Batches</p>
            <Boxes size={18} className="text-gray-400" />
          </div>

          <h2 className="text-3xl font-semibold mt-4">
            {totalBatches}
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
            {totalUnits}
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
            {expiringBatches}
          </h2>

          <p className="text-xs text-gray-500 mt-2">
            Within 90 days
          </p>
        </div>


        <div className="glass p-5 rounded-2xl">
          <div className="flex justify-between items-start">
            <p className="text-xs text-gray-500">Expired / Low Stock</p>
            <AlertTriangle size={18} className="text-red-400" />
          </div>

          <h2 className="text-3xl font-semibold mt-4 text-red-400">
            {expiredBatches + lowStockBatches}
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
                <th className="px-6 py-4">Actions</th>
              </tr>

            </thead>


            <tbody className="divide-y divide-white/5">

              {filteredBatches.length > 0 ? (

                filteredBatches.map((batch) => {

                  const status = getBatchStatus(batch);

                  return (

                    <tr
                      key={batch.id}
                      className="hover:bg-white/5 transition"
                    >

                      <td className="px-6 py-5">
                        <p className="text-sm font-medium text-white">
                          {batch.medicine}
                        </p>

                        <p className="text-xs text-gray-500 mt-1">
                          {batch.supplier}
                        </p>
                      </td>


                      <td className="px-6 py-5 text-sm text-gray-400">
                        {batch.batchNumber}
                      </td>


                      <td className="px-6 py-5 text-sm text-gray-400">
                        {new Date(batch.expiryDate + "T00:00:00").toLocaleDateString("en-IN")}
                      </td>


                      <td className="px-6 py-5">
                        <span className={`text-sm ${
                          Number(batch.quantity) <= 10
                            ? "text-orange-400"
                            : "text-gray-300"
                        }`}>
                          {batch.quantity} units
                        </span>
                      </td>


                      <td className="px-6 py-5 text-sm text-gray-400">
                        ₹{batch.purchasePrice}
                      </td>


                      <td className="px-6 py-5 text-sm text-gray-300">
                        ₹{batch.sellingPrice}
                      </td>


                      <td className="px-6 py-5">

                        <span className={`px-3 py-1.5 rounded-full border text-[10px] font-medium whitespace-nowrap ${getStatusStyle(status)}`}>
                          {status}
                        </span>

                      </td>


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
                            className="text-gray-500 hover:text-red-400 transition"
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>

                      </td>

                    </tr>

                  );

                })

              ) : (

                <tr>
                  <td colSpan="8" className="px-6 py-16 text-center">

                    <Package
                      size={30}
                      className="mx-auto text-gray-600 mb-3"
                    />

                    <p className="text-sm text-gray-400">
                      No inventory batches found.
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
                  {editingId ? "Edit Batch" : "Add New Batch"}
                </h2>
              </div>

              <button
                onClick={handleCloseModal}
                className="text-gray-500 hover:text-white transition"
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

                {/* Medicine */}
                <div>
                  <label className="block text-xs text-gray-400 mb-2">
                    Medicine Name
                  </label>

                  <input
                    type="text"
                    name="medicine"
                    value={formData.medicine}
                    onChange={handleInputChange}
                    placeholder="Enter medicine name"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  />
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
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  />
                </div>


                {/* Supplier */}
                <div className="sm:col-span-2">
                  <label className="block text-xs text-gray-400 mb-2">
                    Supplier Name
                  </label>

                  <input
                    type="text"
                    name="supplier"
                    value={formData.supplier}
                    onChange={handleInputChange}
                    placeholder="Enter supplier name"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  />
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
                  className="px-5 py-3 rounded-xl text-sm text-gray-400 hover:text-white hover:bg-white/5 transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="px-5 py-3 bg-white text-black rounded-xl text-sm font-semibold hover:bg-gray-200 transition"
                >
                  {editingId ? "Save Changes" : "Add Batch"}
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
