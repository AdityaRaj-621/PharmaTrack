
import { useState } from "react";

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


function Suppliers() {

  // Initial supplier data
  const [suppliers, setSuppliers] = useState([
    {
      id: 1,
      name: "ABC Pharmaceuticals",
      contactPerson: "Rahul Sharma",
      phone: "9876543210",
      email: "abc@example.com",
      address: "Patna, Bihar",
      status: "Active",
    },
    {
      id: 2,
      name: "MedPlus Distributors",
      contactPerson: "Amit Kumar",
      phone: "9876543211",
      email: "medplus@example.com",
      address: "Kochi, Kerala",
      status: "Active",
    },
    {
      id: 3,
      name: "HealthCare Supplies",
      contactPerson: "Priya Singh",
      phone: "9876543212",
      email: "healthcare@example.com",
      address: "Delhi, India",
      status: "Active",
    },
    {
      id: 4,
      name: "Wellness Pharma",
      contactPerson: "Ankit Verma",
      phone: "9876543213",
      email: "wellness@example.com",
      address: "Mumbai, Maharashtra",
      status: "Inactive",
    },
  ]);


  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedSupplier, setSelectedSupplier] = useState(null);

  // Search and filter
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  // Form error
  const [formError, setFormError] = useState("");


  // Initial form values
  const initialForm = {
    name: "",
    contactPerson: "",
    phone: "",
    email: "",
    address: "",
    status: "Active",
  };

  const [formData, setFormData] = useState(initialForm);


  // Statistics
  const totalSuppliers = suppliers.length;

  const activeSuppliers = suppliers.filter(
    (supplier) => supplier.status === "Active"
  ).length;

  const inactiveSuppliers = suppliers.filter(
    (supplier) => supplier.status === "Inactive"
  ).length;


  // Search and filter suppliers
  const filteredSuppliers = suppliers.filter((supplier) => {

    const search = searchTerm.toLowerCase();

    const matchesSearch =
      supplier.name.toLowerCase().includes(search) ||
      supplier.contactPerson.toLowerCase().includes(search) ||
      supplier.email.toLowerCase().includes(search) ||
      supplier.phone.includes(search);

    const matchesFilter =
      activeFilter === "all" ||
      supplier.status.toLowerCase() === activeFilter;

    return matchesSearch && matchesFilter;
  });


  // Handle form inputs
  const handleInputChange = (e) => {

    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setFormError("");
  };


  // Reset form
  const resetForm = () => {

    setFormData(initialForm);
    setEditingId(null);
    setFormError("");
  };


  // Open add supplier modal
  const handleAddSupplier = () => {

    resetForm();
    setShowModal(true);
  };


  // Open edit supplier modal
  const handleEdit = (supplier) => {

    setFormData({
      name: supplier.name,
      contactPerson: supplier.contactPerson,
      phone: supplier.phone,
      email: supplier.email,
      address: supplier.address,
      status: supplier.status,
    });

    setEditingId(supplier.id);
    setFormError("");
    setShowModal(true);
    setSelectedSupplier(null);
  };


  // Save supplier
  const handleSaveSupplier = (e) => {

    e.preventDefault();

    const cleanedData = {
      name: formData.name.trim(),
      contactPerson: formData.contactPerson.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim().toLowerCase(),
      address: formData.address.trim(),
      status: formData.status,
    };


    // Required field validation
    if (
      !cleanedData.name ||
      !cleanedData.contactPerson ||
      !cleanedData.phone ||
      !cleanedData.email ||
      !cleanedData.address
    ) {
      setFormError("Please fill in all fields.");
      return;
    }


    // Phone validation
    if (!/^[0-9]{10}$/.test(cleanedData.phone)) {
      setFormError("Enter a valid 10-digit phone number.");
      return;
    }


    // Email validation
    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedData.email)
    ) {
      setFormError("Enter a valid email address.");
      return;
    }


    // Duplicate email validation
    const duplicateEmail = suppliers.some(
      (supplier) =>
        supplier.email.toLowerCase() === cleanedData.email &&
        supplier.id !== editingId
    );

    if (duplicateEmail) {
      setFormError("A supplier with this email already exists.");
      return;
    }


    // Duplicate phone validation
    const duplicatePhone = suppliers.some(
      (supplier) =>
        supplier.phone === cleanedData.phone &&
        supplier.id !== editingId
    );

    if (duplicatePhone) {
      setFormError("A supplier with this phone number already exists.");
      return;
    }


    // Update supplier
    if (editingId !== null) {

      setSuppliers((previousSuppliers) =>
        previousSuppliers.map((supplier) =>
          supplier.id === editingId
            ? { ...cleanedData, id: editingId }
            : supplier
        )
      );

    } else {

      // Add supplier
      const newSupplier = {
        ...cleanedData,
        id: Date.now(),
      };

      setSuppliers((previousSuppliers) => [
        ...previousSuppliers,
        newSupplier,
      ]);
    }


    resetForm();
    setShowModal(false);
  };


  // Delete supplier
  const handleDelete = (id) => {

    const confirmed = window.confirm(
      "Are you sure you want to delete this supplier?"
    );

    if (confirmed) {

      setSuppliers((previousSuppliers) =>
        previousSuppliers.filter(
          (supplier) => supplier.id !== id
        )
      );

      if (selectedSupplier?.id === id) {
        setSelectedSupplier(null);
      }
    }
  };


  // Close form modal
  const handleCloseModal = () => {

    resetForm();
    setShowModal(false);
  };


  return (

    <div className="space-y-8 animate-entry">

      {/* Page heading */}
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

        <button
          onClick={handleAddSupplier}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-white text-black rounded-xl text-sm font-semibold hover:bg-gray-200 transition"
        >
          <Plus size={17} />
          Add Supplier
        </button>

      </section>


      {/* Statistics cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">

        <div className="glass p-5 rounded-2xl">

          <div className="flex justify-between items-start">
            <p className="text-xs text-gray-500">
              Total Suppliers
            </p>

            <Users size={19} className="text-gray-400" />
          </div>

          <h2 className="text-3xl font-semibold mt-4">
            {totalSuppliers}
          </h2>

          <p className="text-xs text-gray-500 mt-2">
            Registered suppliers
          </p>

        </div>


        <div className="glass p-5 rounded-2xl">

          <div className="flex justify-between items-start">
            <p className="text-xs text-gray-500">
              Active Suppliers
            </p>

            <Truck size={19} className="text-emerald-400" />
          </div>

          <h2 className="text-3xl font-semibold mt-4 text-emerald-400">
            {activeSuppliers}
          </h2>

          <p className="text-xs text-gray-500 mt-2">
            Currently active
          </p>

        </div>


        <div className="glass p-5 rounded-2xl">

          <div className="flex justify-between items-start">
            <p className="text-xs text-gray-500">
              Inactive Suppliers
            </p>

            <Building2 size={19} className="text-orange-400" />
          </div>

          <h2 className="text-3xl font-semibold mt-4 text-orange-400">
            {inactiveSuppliers}
          </h2>

          <p className="text-xs text-gray-500 mt-2">
            Currently inactive
          </p>

        </div>

      </section>


      {/* Supplier directory */}
      <section className="glass rounded-2xl overflow-hidden">

        {/* Search and filters */}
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
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

          </div>

        </div>


        {/* Supplier table */}
        <div className="overflow-x-auto">

          <table className="w-full text-left min-w-max">

            <thead className="bg-white/5 text-xs uppercase tracking-widest text-gray-500">

              <tr>
                <th className="px-6 py-4">Supplier</th>
                <th className="px-6 py-4">Contact Person</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Actions</th>
              </tr>

            </thead>


            <tbody className="divide-y divide-white/5">

              {filteredSuppliers.length > 0 ? (

                filteredSuppliers.map((supplier) => (

                  <tr
                    key={supplier.id}
                    className="hover:bg-white/5 transition"
                  >

                    <td className="px-6 py-5">

                      <p className="text-sm font-medium text-white">
                        {supplier.name}
                      </p>

                      <p className="text-xs text-gray-500 mt-1">
                        {supplier.address}
                      </p>

                    </td>


                    <td className="px-6 py-5 text-sm text-gray-300">
                      {supplier.contactPerson}
                    </td>


                    <td className="px-6 py-5 text-sm text-gray-400">
                      {supplier.phone}
                    </td>


                    <td className="px-6 py-5 text-sm text-gray-400">
                      {supplier.email}
                    </td>


                    <td className="px-6 py-5">

                      <span
                        className={`px-3 py-1.5 rounded-full border text-xs ${
                          supplier.status === "Active"
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : "bg-gray-500/10 text-gray-400 border-gray-500/20"
                        }`}
                      >
                        {supplier.status}
                      </span>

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
                          className="text-gray-500 hover:text-red-400 transition"
                        >
                          <Trash2 size={16} />
                        </button>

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
                      No suppliers found.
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


        {/* Table footer */}
        <div className="px-6 py-4 border-t border-white/10">

          <p className="text-xs text-gray-500">
            Showing {filteredSuppliers.length} of {totalSuppliers} suppliers
          </p>

        </div>

      </section>


      {/* Add / Edit Supplier Modal */}
      {showModal && (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">

          <div className="w-full max-w-2xl max-h-screen overflow-y-auto bg-[#101010] border border-white/10 rounded-2xl shadow-2xl">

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
                className="text-gray-500 hover:text-white transition"
              >
                <X size={20} />
              </button>

            </div>


            <form
              onSubmit={handleSaveSupplier}
              className="p-6 space-y-5"
            >

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                {/* Supplier name */}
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
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  />
                </div>


                {/* Contact person */}
                <div>
                  <label className="block text-xs text-gray-400 mb-2">
                    Contact Person
                  </label>

                  <input
                    type="text"
                    name="contactPerson"
                    value={formData.contactPerson}
                    onChange={handleInputChange}
                    placeholder="Enter contact person"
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
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="10-digit phone number"
                    maxLength={10}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  />
                </div>


                {/* Email */}
                <div>
                  <label className="block text-xs text-gray-400 mb-2">
                    Email Address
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
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-white/30 resize-none"
                  />
                </div>


                {/* Status */}
                <div className="sm:col-span-2">
                  <label className="block text-xs text-gray-400 mb-2">
                    Supplier Status
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full bg-[#111111] border border-white/10 rounded-xl px-4 py-3 text-sm text-gray-300 outline-none"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

              </div>


              {/* Error message */}
              {formError && (

                <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                  {formError}
                </p>

              )}


              {/* Form buttons */}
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
                  {editingId !== null ? "Save Changes" : "Add Supplier"}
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

                <span className="inline-block mt-3 px-3 py-1 rounded-full text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {selectedSupplier.status}
                </span>
              </div>


              <div className="space-y-4">

                <div className="flex items-center gap-3">
                  <Users size={17} className="text-gray-500" />

                  <div>
                    <p className="text-xs text-gray-500">
                      Contact Person
                    </p>

                    <p className="text-sm text-gray-200 mt-1">
                      {selectedSupplier.contactPerson}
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
                      {selectedSupplier.phone}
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
                      {selectedSupplier.email}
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

                <button
                  onClick={() => handleEdit(selectedSupplier)}
                  className="flex items-center gap-2 px-4 py-3 bg-white text-black rounded-xl text-sm font-semibold hover:bg-gray-200 transition"
                >
                  <Pencil size={15} />
                  Edit Supplier
                </button>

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
