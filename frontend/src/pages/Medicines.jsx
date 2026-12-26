
import { useState } from "react";

import {
  Search,
  Plus,
  Pill,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

function Medicines() {

  // Modal state
  const [showModal, setShowModal] = useState(false);

  // Store the ID of the medicine being edited
  const [editingId, setEditingId] = useState(null);

  // Form error state
  const [formError, setFormError] = useState("");

  // Form data
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    strength: "",
    manufacturer: "",
    unit: "",
  });

  // Sample medicine data
  const [medicines, setMedicines] = useState([
    {
      id: 1,
      name: "Paracetamol",
      category: "Tablets",
      strength: "500mg",
      manufacturer: "ABC Pharma",
      unit: "Strip of 10",
    },
    {
      id: 2,
      name: "Crocin",
      category: "Tablets",
      strength: "650mg",
      manufacturer: "GSK",
      unit: "Strip of 15",
    },
    {
      id: 3,
      name: "Azithromycin",
      category: "Antibiotic",
      strength: "500mg",
      manufacturer: "Sun Pharma",
      unit: "Strip of 3",
    },
    {
      id: 4,
      name: "Cetirizine",
      category: "Tablets",
      strength: "10mg",
      manufacturer: "Cipla",
      unit: "Strip of 10",
    },
  ]);

  // Search state
  const [searchTerm, setSearchTerm] = useState("");

  // Filter medicines
  const filteredMedicines = medicines.filter((medicine) =>
    medicine.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate unique categories
  const totalCategories = new Set(
    medicines.map((medicine) => medicine.category.toLowerCase())
  ).size;

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));

    setFormError("");
  };

  // Reset form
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

  // Open Add Medicine modal
  const handleOpenAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  // Open Edit Medicine modal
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

  // Add or Update Medicine
  const handleSaveMedicine = (e) => {
    e.preventDefault();

    // Remove unnecessary spaces
    const cleanedData = {
      name: formData.name.trim(),
      category: formData.category.trim(),
      strength: formData.strength.trim(),
      manufacturer: formData.manufacturer.trim(),
      unit: formData.unit.trim(),
    };

    // Validate empty fields
    const emptyField = Object.values(cleanedData).some(
      (value) => value === ""
    );

    if (emptyField) {
      setFormError("Please fill in all the fields.");
      return;
    }

    // Check for duplicate medicines
    // Same name + strength + manufacturer is considered a duplicate.
    const duplicateMedicine = medicines.some((medicine) => {
      const isSameMedicine =
        medicine.name.toLowerCase() === cleanedData.name.toLowerCase() &&
        medicine.strength.toLowerCase() === cleanedData.strength.toLowerCase() &&
        medicine.manufacturer.toLowerCase() === cleanedData.manufacturer.toLowerCase();

      // Ignore the medicine currently being edited
      return isSameMedicine && medicine.id !== editingId;
    });

    if (duplicateMedicine) {
      setFormError(
        "This medicine with the same strength and manufacturer already exists."
      );
      return;
    }

    // Update existing medicine
    if (editingId !== null) {
      setMedicines((prevMedicines) =>
        prevMedicines.map((medicine) =>
          medicine.id === editingId
            ? { ...medicine, ...cleanedData }
            : medicine
        )
      );
    }

    // Add new medicine
    else {
      const newMedicine = {
        id: Date.now(),
        ...cleanedData,
      };

      setMedicines((prevMedicines) => [
        ...prevMedicines,
        newMedicine,
      ]);
    }

    // Close modal and reset form
    resetForm();
    setShowModal(false);
  };

  // Close modal
  const handleCloseModal = () => {
    resetForm();
    setShowModal(false);
  };

  // Delete medicine
  const handleDelete = (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this medicine?"
    );

    if (confirmDelete) {
      setMedicines((prevMedicines) =>
        prevMedicines.filter((medicine) => medicine.id !== id)
      );
    }
  };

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
        <button
          onClick={handleOpenAddModal}
          className="silver-btn flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold"
        >
          <Plus size={18} />
          Add Medicine
        </button>

      </section>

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
            {medicines.length}
          </h3>

        </div>

        <div className="glass rounded-2xl p-5">

          <p className="font-mono text-[10px] tracking-widest text-gray-400">
            MEDICINE CATEGORIES
          </p>

          <h3 className="font-serif text-4xl mt-5">
            {totalCategories.toString().padStart(2, "0")}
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
                <th className="py-4">ACTIONS</th>

              </tr>
            </thead>

            {/* Table Body */}
            <tbody>

              {filteredMedicines.length > 0 ? (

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
                          className="text-gray-400 hover:text-white transition"
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>

                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td
                    colSpan="6"
                    className="text-center py-16 text-gray-500"
                  >

                    <Pill size={32} className="mx-auto mb-4 opacity-50" />

                    <p className="text-sm">
                      No medicines found.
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
                className="text-gray-400 hover:text-white"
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
                  className="px-5 py-3 rounded-lg border border-white/10 text-sm text-gray-400 hover:text-white"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="silver-btn px-5 py-3 rounded-lg text-sm font-semibold"
                >
                  {editingId !== null ? "Update Medicine" : "Save Medicine"}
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
