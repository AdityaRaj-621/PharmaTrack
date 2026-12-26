
import { useState } from "react";
import {
  Users,
  UserCheck,
  UserX,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  ShieldCheck,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

function Staff() {
  const [staff, setStaff] = useState([
    {
      id: 1,
      name: "Rahul Sharma",
      email: "rahul@gmail.com",
      phone: "9876543210",
      role: "OWNER",
      status: "ACTIVE",
      address: "Kochi, Kerala",
      joinedDate: "2026-01-10",
    },
    {
      id: 2,
      name: "Amit Kumar",
      email: "amit@gmail.com",
      phone: "9876543211",
      role: "STAFF",
      status: "ACTIVE",
      address: "Patna, Bihar",
      joinedDate: "2026-03-15",
    },
    {
      id: 3,
      name: "Priya Singh",
      email: "priya@gmail.com",
      phone: "9876543212",
      role: "STAFF",
      status: "ACTIVE",
      address: "Delhi, India",
      joinedDate: "2026-04-20",
    },
    {
      id: 4,
      name: "Ankit Verma",
      email: "ankit@gmail.com",
      phone: "9876543213",
      role: "STAFF",
      status: "INACTIVE",
      address: "Mumbai, Maharashtra",
      joinedDate: "2026-05-12",
    },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [formError, setFormError] = useState("");

  const emptyForm = {
    name: "",
    email: "",
    phone: "",
    role: "STAFF",
    address: "",
  };

  const [formData, setFormData] = useState(emptyForm);

  // Statistics
  const totalStaff = staff.length;

  const activeStaff = staff.filter(
    (person) => person.status === "ACTIVE"
  ).length;

  const inactiveStaff = staff.filter(
    (person) => person.status === "INACTIVE"
  ).length;

  const ownerCount = staff.filter(
    (person) => person.role === "OWNER"
  ).length;

  // Search and filter
  const filteredStaff = staff.filter((person) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      person.name.toLowerCase().includes(search) ||
      person.email.toLowerCase().includes(search) ||
      person.phone.includes(search);

    const matchesFilter =
      activeFilter === "ALL" ||
      person.status === activeFilter;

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
    setFormData(emptyForm);
    setEditingId(null);
    setFormError("");
  };

  // Open add modal
  const handleOpenAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  // Open edit modal
  const handleEdit = (person) => {
    setEditingId(person.id);

    setFormData({
      name: person.name,
      email: person.email,
      phone: person.phone,
      role: person.role,
      address: person.address,
    });

    setFormError("");
    setShowModal(true);
  };

  // Save staff member
  const handleSaveStaff = (e) => {
    e.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const phone = formData.phone.trim();
    const address = formData.address.trim();

    if (!name || !email || !phone || !address) {
      setFormError("Please fill in all fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError("Please enter a valid email address.");
      return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      setFormError("Phone number must contain 10 digits.");
      return;
    }

    const duplicateEmail = staff.some(
      (person) =>
        person.email.toLowerCase() === email &&
        person.id !== editingId
    );

    if (duplicateEmail) {
      setFormError("This email is already registered.");
      return;
    }

    const duplicatePhone = staff.some(
      (person) =>
        person.phone === phone &&
        person.id !== editingId
    );

    if (duplicatePhone) {
      setFormError("This phone number is already registered.");
      return;
    }

    if (editingId) {
      setStaff((prev) =>
        prev.map((person) =>
          person.id === editingId
            ? {
                ...person,
                name,
                email,
                phone,
                role: formData.role,
                address,
              }
            : person
        )
      );
    } else {
      const newPerson = {
        id: Date.now(),
        name,
        email,
        phone,
        role: formData.role,
        address,
        status: "ACTIVE",
        joinedDate: new Date().toISOString().split("T")[0],
      };

      setStaff((prev) => [newPerson, ...prev]);
    }

    resetForm();
    setShowModal(false);
  };

  // Activate or deactivate staff
  const toggleStatus = (id) => {
    setStaff((prev) =>
      prev.map((person) =>
        person.id === id
          ? {
              ...person,
              status:
                person.status === "ACTIVE"
                  ? "INACTIVE"
                  : "ACTIVE",
            }
          : person
      )
    );
  };

  // Delete staff
  const handleDelete = (person) => {
    if (person.role === "OWNER") {
      alert("The owner account cannot be deleted here.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${person.name}?`
    );

    if (confirmed) {
      setStaff((prev) =>
        prev.filter((item) => item.id !== person.id)
      );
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
            Manage your pharmacy team and their access roles.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="silver-btn flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-medium"
        >
          <Plus size={17} />
          Add Staff Member
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        <StatCard
          title="Total Staff"
          value={totalStaff}
          icon={<Users size={19} />}
        />

        <StatCard
          title="Active Staff"
          value={activeStaff}
          icon={<UserCheck size={19} />}
          color="text-green-400"
        />

        <StatCard
          title="Inactive Staff"
          value={inactiveStaff}
          icon={<UserX size={19} />}
          color="text-red-400"
        />

        <StatCard
          title="Owners"
          value={ownerCount}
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
              View and manage pharmacy employees.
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
                placeholder="Search staff..."
                className="w-full sm:w-64 bg-white/5 border border-white/10 rounded-lg py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-white/30"
              />
            </div>

            <select
              value={activeFilter}
              onChange={(e) => setActiveFilter(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-sm text-gray-300 outline-none"
            >
              <option value="ALL">All Staff</option>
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
                <th className="px-6 py-4 font-medium">Employee</th>
                <th className="px-6 py-4 font-medium">Contact</th>
                <th className="px-6 py-4 font-medium">Role</th>
                <th className="px-6 py-4 font-medium">Joined Date</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">

              {filteredStaff.length > 0 ? (
                filteredStaff.map((person) => (
                  <tr
                    key={person.id}
                    className="hover:bg-white/5 transition-colors"
                  >

                    {/* Employee */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">

                        <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-sm font-medium text-white">
                          {person.name.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <p className="text-sm font-medium text-white">
                            {person.name}
                          </p>

                          <p className="text-xs text-gray-500">
                            {person.address}
                          </p>
                        </div>

                      </div>
                    </td>

                    {/* Contact */}
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <p className="text-xs text-gray-300 flex items-center gap-2">
                          <Mail size={13} className="text-gray-500" />
                          {person.email}
                        </p>

                        <p className="text-xs text-gray-500 flex items-center gap-2">
                          <Phone size={13} />
                          {person.phone}
                        </p>
                      </div>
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
                        {person.joinedDate}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-3 py-1 rounded-full border text-xs ${
                          person.status === "ACTIVE"
                            ? "bg-green-500/10 text-green-400 border-green-500/20"
                            : "bg-red-500/10 text-red-400 border-red-500/20"
                        }`}
                      >
                        {person.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">

                        <button
                          onClick={() => handleEdit(person)}
                          title="Edit staff"
                          className="p-2 rounded-lg bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          onClick={() => toggleStatus(person.id)}
                          title={
                            person.status === "ACTIVE"
                              ? "Deactivate"
                              : "Activate"
                          }
                          disabled={person.role === "OWNER"}
                          className="p-2 rounded-lg bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          {person.status === "ACTIVE" ? (
                            <UserX size={15} />
                          ) : (
                            <UserCheck size={15} />
                          )}
                        </button>

                        <button
                          onClick={() => handleDelete(person)}
                          title="Delete staff"
                          disabled={person.role === "OWNER"}
                          className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <Trash2 size={15} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-16 text-center">
                    <Users
                      size={28}
                      className="mx-auto text-gray-600 mb-3"
                    />

                    <p className="text-sm text-gray-400">
                      No staff members found.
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
            Showing {filteredStaff.length} of {totalStaff} staff members
          </p>
        </div>

      </div>

      {/* Add / Edit Staff Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">

          <div className="w-full max-w-lg glass rounded-2xl p-6">

            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-serif italic text-white">
                  {editingId ? "Edit Staff Member" : "Add Staff Member"}
                </h2>

                <p className="text-xs text-gray-500 mt-1">
                  Enter employee information below.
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

            <form onSubmit={handleSaveStaff} className="space-y-4">

              <FormInput
                label="Full Name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Enter full name"
              />

              <FormInput
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="employee@example.com"
              />

              <FormInput
                label="Phone Number"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                placeholder="10 digit phone number"
              />

              <FormInput
                label="Address"
                name="address"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="City, State"
              />

              <div>
                <label className="block text-xs text-gray-400 mb-2">
                  Staff Role
                </label>

                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-gray-300 outline-none focus:border-white/30"
                >
                  <option value="STAFF">Staff</option>
                  <option value="OWNER">Owner</option>
                </select>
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
                  {editingId ? "Save Changes" : "Add Staff"}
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

export default Staff;
