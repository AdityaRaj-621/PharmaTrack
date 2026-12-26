
import { useState } from "react";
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
  Eye,
} from "lucide-react";

function Returns() {
  const [returns, setReturns] = useState([
    {
      id: 1,
      medicine: "Paracetamol",
      batchNumber: "PCM101",
      quantity: 10,
      reason: "Damaged packaging",
      requestDate: "2026-12-20",
      status: "PENDING",
    },
    {
      id: 2,
      medicine: "Crocin",
      batchNumber: "CRO202",
      quantity: 5,
      reason: "Near expiry",
      requestDate: "2026-12-19",
      status: "APPROVED",
    },
    {
      id: 3,
      medicine: "Azithromycin",
      batchNumber: "AZT303",
      quantity: 8,
      reason: "Incorrect delivery",
      requestDate: "2026-12-18",
      status: "COMPLETED",
    },
    {
      id: 4,
      medicine: "Cetirizine",
      batchNumber: "CET404",
      quantity: 3,
      reason: "Damaged medicine",
      requestDate: "2026-12-17",
      status: "REJECTED",
    },
  ]);

  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [showModal, setShowModal] = useState(false);
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    medicine: "",
    batchNumber: "",
    quantity: "",
    reason: "",
  });

  // Statistics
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

  // Search and status filtering
  const filteredReturns = returns.filter((item) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      item.medicine.toLowerCase().includes(search) ||
      item.batchNumber.toLowerCase().includes(search) ||
      item.reason.toLowerCase().includes(search);

    const matchesFilter =
      activeFilter === "ALL" || item.status === activeFilter;

    return matchesSearch && matchesFilter;
  });

  // Form input handler
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFormError("");
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      medicine: "",
      batchNumber: "",
      quantity: "",
      reason: "",
    });

    setFormError("");
  };

  // Create return request
  const handleAddReturn = (e) => {
    e.preventDefault();

    const medicine = formData.medicine.trim();
    const batchNumber = formData.batchNumber.trim();
    const quantity = Number(formData.quantity);
    const reason = formData.reason.trim();

    if (!medicine || !batchNumber || !reason || !formData.quantity) {
      setFormError("Please fill in all fields.");
      return;
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      setFormError("Quantity must be a positive whole number.");
      return;
    }

    const newReturn = {
      id: Date.now(),
      medicine,
      batchNumber,
      quantity,
      reason,
      requestDate: new Date().toISOString().split("T")[0],
      status: "PENDING",
    };

    setReturns((prev) => [newReturn, ...prev]);

    resetForm();
    setShowModal(false);
  };

  // Update request status
  const updateStatus = (id, newStatus) => {
    setReturns((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: newStatus }
          : item
      )
    );
  };

  // Approve request
  const handleApprove = (id) => {
    updateStatus(id, "APPROVED");
  };

  // Reject request
  const handleReject = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to reject this return request?"
    );

    if (confirmed) {
      updateStatus(id, "REJECTED");
    }
  };

  // Complete approved return
  const handleComplete = (id) => {
    const confirmed = window.confirm(
      "Mark this return request as completed?"
    );

    if (confirmed) {
      updateStatus(id, "COMPLETED");
    }
  };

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
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="silver-btn flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-medium"
        >
          <Plus size={17} />
          New Return Request
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">

        <StatCard
          title="Total Requests"
          value={totalReturns}
          icon={<RotateCcw size={19} />}
        />

        <StatCard
          title="Pending"
          value={pendingReturns}
          icon={<Clock size={19} />}
          color="text-yellow-400"
        />

        <StatCard
          title="Approved"
          value={approvedReturns}
          icon={<CheckCircle size={19} />}
          color="text-blue-400"
        />

        <StatCard
          title="Completed"
          value={completedReturns}
          icon={<Check size={19} />}
          color="text-green-400"
        />

        <StatCard
          title="Rejected"
          value={rejectedReturns}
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
              className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-gray-300 outline-none focus:border-white/30"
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

              {filteredReturns.length > 0 ? (
                filteredReturns.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-white/5 transition-colors"
                  >

                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-white">
                        {item.medicine}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-xs font-mono text-gray-400">
                        {item.batchNumber}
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
                        {item.requestDate}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-3 py-1 rounded-full border text-xs font-medium ${getStatusStyle(
                          item.status
                        )}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">

                        {item.status === "PENDING" && (
                          <>
                            <button
                              onClick={() => handleApprove(item.id)}
                              title="Approve"
                              className="p-2 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 transition-colors"
                            >
                              <Check size={16} />
                            </button>

                            <button
                              onClick={() => handleReject(item.id)}
                              title="Reject"
                              className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors"
                            >
                              <X size={16} />
                            </button>
                          </>
                        )}

                        {item.status === "APPROVED" && (
                          <button
                            onClick={() => handleComplete(item.id)}
                            title="Mark as completed"
                            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 text-xs transition-colors"
                          >
                            <CheckCircle size={15} />
                            Complete
                          </button>
                        )}

                        {(item.status === "REJECTED" ||
                          item.status === "COMPLETED") && (
                          <span className="text-xs text-gray-600">
                            No actions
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
                      No return requests found.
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
                onClick={() => {
                  resetForm();
                  setShowModal(false);
                }}
                className="p-2 rounded-lg hover:bg-white/10 text-gray-400"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleAddReturn} className="space-y-4">

              <FormInput
                label="Medicine Name"
                name="medicine"
                value={formData.medicine}
                onChange={handleInputChange}
                placeholder="e.g. Paracetamol"
              />

              <FormInput
                label="Batch Number"
                name="batchNumber"
                value={formData.batchNumber}
                onChange={handleInputChange}
                placeholder="e.g. PCM101"
              />

              <FormInput
                label="Quantity"
                name="quantity"
                type="number"
                value={formData.quantity}
                onChange={handleInputChange}
                placeholder="Enter quantity"
              />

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
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none resize-none focus:border-white/30"
                />
              </div>

              {formError && (
                <p className="text-sm text-red-400">
                  {formError}
                </p>
              )}

              <div className="flex gap-3 pt-3">

                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setShowModal(false);
                  }}
                  className="flex-1 px-4 py-3 rounded-xl border border-white/10 text-sm text-gray-400 hover:bg-white/5"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 silver-btn px-4 py-3 rounded-xl text-sm font-medium"
                >
                  Create Request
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
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
      />
    </div>
  );
}

export default Returns;
