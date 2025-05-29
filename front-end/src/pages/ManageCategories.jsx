import { useEffect, useState } from "react";
import AdminHeader from "../components/AdminHeader";
import Footer from "../components/Footer";

export const ManageCategories = () => {
  const [categories, setCategories] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const accessToken = localStorage.getItem("accessToken");

  // Fetch categories on component mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch("http://localhost:8081/api/categories", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch categories");
        }

        const data = await response.json();
        setCategories(data);
      } catch (error) {
        console.error("Error fetching categories:", error);
        setError("Error fetching categories");
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Add new category
  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) return;

    if (
      categories.some(
        (cat) => cat.name.toLowerCase() === newCategoryName.trim().toLowerCase()
      )
    ) {
      alert("Category already exists!");
      return;
    }

    try {
      const response = await fetch("http://localhost:8081/api/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ name: newCategoryName.trim() }),
      });

      if (!response.ok) {
        throw new Error("Failed to add category");
      }

      const createdCategory = await response.json();
      setCategories([createdCategory, ...categories]);
      setNewCategoryName("");
    } catch (error) {
      console.error("Error adding category:", error);
      alert("Error adding category");
    }
  };

  // Show confirmation modal
  const confirmDeleteCategory = (category) => {
    setCategoryToDelete(category);
    setShowConfirmModal(true);
  };

  // Delete category after confirmation
  const handleDeleteCategory = async () => {
    if (!categoryToDelete) return;

    try {
      const response = await fetch(
        `http://localhost:8081/api/categories/${categoryToDelete.id}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to delete category");
      }

      setCategories(categories.filter((cat) => cat.id !== categoryToDelete.id));
      setCategoryToDelete(null);
      setShowConfirmModal(false);
    } catch (error) {
      console.error("Error deleting category:", error);
      alert("Error deleting category");
      setShowConfirmModal(false);
    }
  };

  // Cancel deletion
  const cancelDelete = () => {
    setCategoryToDelete(null);
    setShowConfirmModal(false);
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <AdminHeader />
      <div className="flex-grow container mx-auto p-6 text-[#3b3024]">
        <h1 className="text-3xl font-bold mb-6 text-center">Manage Categories</h1>
        <p className="text-lg text-center mb-6">
          Add new categories or delete existing ones.
        </p>

        {error && <p className="text-red-600 text-center mb-4">{error}</p>}

        {loading ? (
          <p className="text-center">Loading categories...</p>
        ) : (
          <>
            {/* Categories Table */}
            <div className="mt-6">
              <h2 className="text-2xl font-semibold mb-2">Categories</h2>
              <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-300 bg-[#f8f4e3] shadow-md rounded-lg">
                  <thead>
                    <tr className="bg-[#503e35] text-white">
                      <th className="px-4 py-2 text-left">Category Name</th>
                      <th className="px-4 py-2 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.length > 0 ? (
                      categories.map((category) => (
                        <tr
                          key={category.id}
                          className="border-b border-gray-300 hover:bg-gray-100"
                        >
                          <td className="px-4 py-2 font-bold">{category.name}</td>
                          <td className="px-4 py-2">
                            <button
                              onClick={() => confirmDeleteCategory(category)}
                              className="bg-red-600 text-white px-3 py-1 rounded-md hover:bg-red-700"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="2" className="px-4 py-2 text-center">
                          No categories available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Add New Category */}
            <div className="mt-6">
              <h2 className="text-2xl font-semibold mb-2">Add a New Category</h2>
              <div className="bg-[#f8f4e3] p-4 rounded-lg shadow-md">
                <input
                  type="text"
                  placeholder="Enter category name"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-full p-2 border rounded-md mb-2"
                />
                <button
                  onClick={handleAddCategory}
                  className="bg-[#503e35] text-white px-4 py-2 rounded-md hover:bg-[#3b3024]"
                >
                  Add Category
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-96 max-w-full">
            <h3 className="text-xl font-semibold mb-4">Confirm Delete</h3>
            <p className="mb-6">
              Are you sure you want to delete category:{" "}
              <span className="font-bold">{categoryToDelete?.name}</span>?
            </p>
            <div className="flex justify-end space-x-4">
              <button
                onClick={cancelDelete}
                className="px-4 py-2 rounded-md border border-gray-400 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteCategory}
                className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default ManageCategories;
