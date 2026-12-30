
import { useState, useEffect, useCallback } from "react";

import {
  ArrowDownLeft,
  Search,
  Plus,
  X,
  Check,
  Clock,
  XCircle,
  CheckCircle,
  RotateCcw,
  Package,
} from "lucide-react";

import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";

// --------------------------------
// API Helpers
// --------------------------------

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

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN");
}

// --------------------------------
// Initial Form
// --------------------------------

const initialForm = {
  batch: "",
  quantity: "",
  reason: "",
};

function Returns() {
  const { isOwner } = useAuth();
  // Backend data
  const [returns, setReturns] = useState([]);
  const [batches, setBatches] = useState([]);
  const [medicines, setMedicines] = useState([]);

  // Loading states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  // Errors
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");

  // Search and filters
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");

  // Modal
  const [showModal, setShowModal] = useState(false);

  // Form
  const [formData, setFormData] = useState(initialForm);

  // --------------------------------
  // Fetch Returns, Batches, Medicines
  // --------------------------------

  const fetchData = useCallback(async (showLoader = true) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      setPageError("");

      const [
        returnsResponse,
        batchesResponse,
        medicinesResponse,
      ] = await Promise.all([
        axiosInstance.get("returns/"),
        axiosInstance.get("batches/"),
        axiosInstance.get("medicines/"),
      ]);

      setReturns(getListData(returnsResponse.data));
      setBatches(getListData(batchesResponse.data));
      setMedicines(getListData(medicinesResponse.data));

    } catch (error) {
      console.error("Fetch Returns Error:", error);

      setPageError(
        getApiErrorMessage(
          error,
          "Unable to load return requests."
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

    Promise.all([
      axiosInstance.get("returns/"),
      axiosInstance.get("batches/"),
      axiosInstance.get("medicines/"),
    ])
      .then(([returnsResponse, batchesResponse, medicinesResponse]) => {
        if (!active) return;
        setReturns(getListData(returnsResponse.data));
        setBatches(getListData(batchesResponse.data));
        setMedicines(getListData(medicinesResponse.data));
        setPageError("");
      })
      .catch((error) => {
        if (!active) return;
        console.error("Fetch Returns Error:", error);
        setPageError(
          getApiErrorMessage(error, "Unable to load return requests.")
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
  // Resolve Batch Information
  // --------------------------------

  const getBatchDetails = (returnItem) => {
    if (!returnItem.batch) {
      return null;
    }

    if (typeof returnItem.batch === "object") {
      return returnItem.batch;
    }

    return batches.find(
      (batch) => String(batch.id) === String(returnItem.batch)
    );
  };

  // --------------------------------
  // Get Medicine Name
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

  // --------------------------------
  // Search Return Information
  // --------------------------------

  const getReturnMedicine = (item) => {
    const batch = getBatchDetails(item);

    if (!batch) {
      return "Unknown Medicine";
    }

    return getMedicineName(batch.medicine);
  };

  const getReturnBatchNumber = (item) => {
    const batch = getBatchDetails(item);

    return batch?.batch_number || `Batch #${item.batch}`;
  };

  // --------------------------------
  // Statistics
  // --------------------------------

  const totalReturns = returns.length;

  const pendingReturns = returns.filter(
    (item) => item.status === "PENDING"
  ).length;

  const approvedReturns = returns.filter(
    (item) => item.status === "APPROVED"
  ).length;

  const completedReturns = returns.filter(
    (item) => item.status === "COMPLETED"
  ).length;

  const rejectedReturns = returns.filter(
    (item) => item.status === "REJECTED"
  ).length;

  // --------------------------------
  // Search and Status Filtering
  // --------------------------------

  const filteredReturns = returns.filter((item) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      getReturnMedicine(item).toLowerCase().includes(search) ||
      getReturnBatchNumber(item).toLowerCase().includes(search) ||
      item.reason.toLowerCase().includes(search);

    const matchesFilter =
      activeFilter === "ALL" ||
      item.status === activeFilter;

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
  // Selected Batch
  // --------------------------------

  const selectedBatch = batches.find(
    (batch) => String(batch.id) === String(formData.batch)
  );

  // --------------------------------
  // Reset Form
  // --------------------------------

  const resetForm = () => {
    setFormData(initialForm);
    setFormError("");
  };

  // --------------------------------
  // Open Add Return Modal
  // --------------------------------

  const handleOpenModal = () => {
    resetForm();
    setShowModal(true);
  };

  // --------------------------------
  // Create Return Request
  // --------------------------------

  const handleAddReturn = async (e) => {
    e.preventDefault();

    const batchId = Number(formData.batch);
    const quantity = Number(formData.quantity);
    const reason = formData.reason.trim();

    if (
      !formData.batch ||
      !formData.quantity ||
      !reason
    ) {
      setFormError("Please fill in all fields.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      setFormError(
        "Quantity must be a positive whole number."
      );
      return;
    }

    if (!selectedBatch) {
      setFormError("Please select a valid medicine batch.");
      return;
    }

    if (quantity > Number(selectedBatch.quantity)) {
      setFormError(
        `Only ${selectedBatch.quantity} units are available in this batch.`
      );
      return;
    }

    const payload = {
      batch: batchId,
      quantity,
      reason,
    };

    try {
      setSaving(true);
      setFormError("");

      await axiosInstance.post("returns/", payload);

      // Refresh return and stock data
      await fetchData(false);

      resetForm();
      setShowModal(false);

    } catch (error) {
      console.error("Create Return Error:", error);

      setFormError(
        getApiErrorMessage(
          error,
          "Unable to create return request."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  // --------------------------------
  // Update Return Status
  // --------------------------------

  const updateStatus = async (id, newStatus) => {
    try {
      setUpdatingId(id);
      setPageError("");

      await axiosInstance.patch(
        `returns/${id}/`,
        {
          status: newStatus,
        }
      );

      // Refresh returns and inventory
      await fetchData(false);

    } catch (error) {
      console.error("Update Return Status Error:", error);

      setPageError(
        getApiErrorMessage(
          error,
          `Unable to update return status to ${newStatus}.`
        )
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // --------------------------------
  // Approve Request
  // --------------------------------

  const handleApprove = (id) => {
    updateStatus(id, "APPROVED");
  };

  // --------------------------------
  // Reject Request
  // --------------------------------

  const handleReject = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to reject this return request?"
    );

    if (confirmed) {
      updateStatus(id, "REJECTED");
    }
  };

  // --------------------------------
  // Complete Approved Return
  // --------------------------------

  const handleComplete = (id) => {
    const confirmed = window.confirm(
      "Mark this return request as completed? The corresponding batch stock will be deducted."
    );

    if (confirmed) {
      updateStatus(id, "COMPLETED");
    }
  };

  // --------------------------------
  // Status Styling
  // --------------------------------

  const getStatusStyle = (status) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-500/10 text-yellow-400 border-yellow-500/20";

      case "APPROVED":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";

      case "COMPLETED":
        return "bg-green-500/10 text-green-400 border-green-500/20";

      case "REJECTED":
        return "bg-red-500/10 text-red-400 border-red-500/20";

      default:
        return "bg-white/5 text-gray-400 border-white/10";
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
  // UI
  // --------------------------------

  return (
    <div className="animate-entry space-y-8">

      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-gray-500 mb-2">
            Inventory Management / Returns
          </p>

          <h1 className="text-3xl font-serif italic text-white">
            Return Requests
          </h1>

          <p className="text-sm text-gray-500 mt-2">
            Manage and track medicine return requests.
          </p>
        </div>

        <button
          onClick={handleOpenModal}
          disabled={batches.length === 0}
          className="silver-btn flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-medium disabled:opacity-50"
        >
          <Plus size={17} />
          New Return Request
        </button>

      </div>

      {/* Page Error */}
      {pageError && (
        <div className="bg-red-500/5 border border-red-500/20 rounded-xl p-4">
          <p className="text-sm text-red-400">
            {pageError}
          </p>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">

        <StatCard
          title="Total Requests"
          value={loading ? "..." : totalReturns}
          icon={<RotateCcw size={19} />}
        />

        <StatCard
          title="Pending"
          value={loading ? "..." : pendingReturns}
          icon={<Clock size={19} />}
          color="text-yellow-400"
        />

        <StatCard
          title="Approved"
          value={loading ? "..." : approvedReturns}
          icon={<CheckCircle size={19} />}
          color="text-blue-400"
        />

        <StatCard
          title="Completed"
          value={loading ? "..." : completedReturns}
          icon={<Check size={19} />}
          color="text-green-400"
        />

        <StatCard
          title="Rejected"
          value={loading ? "..." : rejectedReturns}
          icon={<XCircle size={19} />}
          color="text-red-400"
        />

      </div>

      {/* Returns Table */}
      <div className="glass rounded-2xl overflow-hidden">

        {/* Search and Filter */}
        <div className="p-5 border-b border-white/10 flex flex-col lg:flex-row gap-4 lg:items-center lg:justify-between">

          <div>
            <h2 className="text-lg font-serif italic text-white">
              Return History
            </h2>

            <p className="text-xs text-gray-500 mt-1">
              View and manage all medicine returns.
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
                placeholder="Search returns..."
                className="w-full sm:w-64 bg-white/5 border border-white/10 rounded-lg py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-white/30"
              />
            </div>

            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
              className="bg-[#111111] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-gray-300 outline-none focus:border-white/30"
            >
              <option value="ALL">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="COMPLETED">Completed</option>
              <option value="REJECTED">Rejected</option>
            </select>

          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">

          <table className="w-full text-left min-w-max">

            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">

                <th className="px-6 py-4 font-medium">Medicine</th>
                <th className="px-6 py-4 font-medium">Batch Number</th>
                <th className="px-6 py-4 font-medium">Quantity</th>
                <th className="px-6 py-4 font-medium">Reason</th>
                <th className="px-6 py-4 font-medium">Request Date</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Actions</th>

              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">

              {loading ? (

                <tr>
                  <td colSpan="7" className="px-6 py-16 text-center text-gray-400">
                    Loading return requests...
                  </td>
                </tr>

              ) : filteredReturns.length > 0 ? (

                filteredReturns.map((item) => (

                  <tr
                    key={item.id}
                    className="hover:bg-white/5 transition-colors"
                  >

                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-white">
                        {getReturnMedicine(item)}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-xs font-mono text-gray-400">
                        {getReturnBatchNumber(item)}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-300">
                        {item.quantity} units
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-400">
                        {item.reason}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-xs font-mono text-gray-400">
                        {formatDate(item.created_at)}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-3 py-1 rounded-full border text-xs font-medium ${getStatusStyle(item.status)}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">

                      <div className="flex items-center gap-2">

                        {isOwner && item.status === "PENDING" && (
                          <>
                            <button
                              onClick={() => handleApprove(item.id)}
                              disabled={updatingId === item.id}
                              title="Approve"
                              className="p-2 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors disabled:opacity-40"
                            >
                              <Check size={16} />
                            </button>

                            <button
                              onClick={() => handleReject(item.id)}
                              disabled={updatingId === item.id}
                              title="Reject"
                              className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors disabled:opacity-40"
                            >
                              <X size={16} />
                            </button>
                          </>
                        )}

                        {isOwner && item.status === "APPROVED" && (
                          <button
                            onClick={() => handleComplete(item.id)}
                            disabled={updatingId === item.id}
                            title="Mark as completed"
                            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 text-xs transition-colors disabled:opacity-40"
                          >
                            <CheckCircle size={15} />
                            {updatingId === item.id
                              ? "Updating..."
                              : "Complete"}
                          </button>
                        )}

                        {(!isOwner ||
                          item.status === "REJECTED" ||
                          item.status === "COMPLETED") && (
                          <span className="text-xs text-gray-600">
                            {isOwner ? "No actions" : "Owner only"}
                          </span>
                        )}

                      </div>

                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td colSpan="7" className="px-6 py-16 text-center">

                    <ArrowDownLeft
                      size={28}
                      className="mx-auto text-gray-600 mb-3"
                    />

                    <p className="text-sm text-gray-400">
                      {pageError
                        ? "Return requests could not be loaded."
                        : "No return requests found."}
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

        <div className="px-6 py-4 border-t border-white/10">
          <p className="text-xs text-gray-500">
            Showing {filteredReturns.length} of {totalReturns} requests
          </p>
        </div>

      </div>

      {/* Add Return Modal */}
      {showModal && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">

          <div className="w-full max-w-lg glass rounded-2xl p-6">

            <div className="flex items-center justify-between mb-6">

              <div>
                <h2 className="text-xl font-serif italic text-white">
                  New Return Request
                </h2>

                <p className="text-xs text-gray-500 mt-1">
                  Enter the medicine return details.
                </p>
              </div>

              <button
                onClick={handleCloseModal}
                disabled={saving}
                className="p-2 rounded-lg hover:bg-white/10 text-gray-400 disabled:opacity-40"
              >
                <X size={19} />
              </button>

            </div>

            <form onSubmit={handleAddReturn} className="space-y-4">

              {/* Medicine Batch */}
              <div>
                <label className="block text-xs text-gray-400 mb-2">
                  Medicine / Batch
                </label>

                <select
                  name="batch"
                  value={formData.batch}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-[#181818] border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                >
                  <option value="">Select medicine batch</option>

                  {batches.map((batch) => (
                    <option
                      key={batch.id}
                      value={batch.id}
                      disabled={Number(batch.quantity) <= 0}
                    >
                      {getMedicineName(batch.medicine)}
                      {" - "}
                      {batch.batch_number}
                      {" ("}
                      {batch.quantity}
                      {" units available)"}
                    </option>
                  ))}
                </select>
              </div>

              {/* Available Quantity */}
              {selectedBatch && (
                <div className="flex items-center gap-2 bg-white/5 rounded-xl p-3">
                  <Package size={17} className="text-gray-400" />

                  <p className="text-xs text-gray-400">
                    Available stock:{" "}
                    <span className="text-white font-medium">
                      {selectedBatch.quantity} units
                    </span>
                  </p>
                </div>
              )}

              {/* Quantity */}
              <FormInput
                label="Return Quantity"
                name="quantity"
                type="number"
                value={formData.quantity}
                onChange={handleInputChange}
                placeholder="Enter quantity"
                min="1"
                max={selectedBatch?.quantity}
              />

              {/* Reason */}
              <div>
                <label className="block text-xs text-gray-400 mb-2">
                  Return Reason
                </label>

                <textarea
                  name="reason"
                  value={formData.reason}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="Explain why the medicine is being returned..."
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none resize-none focus:border-white/30"
                />
              </div>

              {/* Form Error */}
              {formError && (
                <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                  {formError}
                </p>
              )}

              {/* Form Buttons */}
              <div className="flex gap-3 pt-3">

                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={saving}
                  className="flex-1 px-4 py-3 rounded-xl border border-white/10 text-sm text-gray-400 hover:bg-white/5 disabled:opacity-40"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || batches.length === 0}
                  className="flex-1 silver-btn px-4 py-3 rounded-xl text-sm font-medium disabled:opacity-50"
                >
                  {saving ? "Creating..." : "Create Request"}
                </button>

              </div>

            </form>

          </div>
        </div>

      )}

    </div>
  );
}

// --------------------------------
// Reusable Statistics Card
// --------------------------------

function StatCard({
  title,
  value,
  icon,
  color = "text-white",
}) {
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

// --------------------------------
// Reusable Form Input
// --------------------------------

function FormInput({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
  min,
  max,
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
        min={min}
        max={max}
        required
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
      />

    </div>
  );
}

export default Returns;
