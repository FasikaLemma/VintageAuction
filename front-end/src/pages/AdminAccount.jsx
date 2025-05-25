import React, { useEffect, useState } from "react";
import AdminHeader from "../components/AdminHeader";
import Footer from "../components/Footer";
import { dummyUsers } from "../context/AuthContext"; // adjust path if needed

const AdminAccount = () => {
  const [adminAccounts, setAdminAccounts] = useState([]);
  const [originalAdminAccounts, setOriginalAdminAccounts] = useState([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const admins = dummyUsers.filter((user) => user.role === "admin");
    setAdminAccounts(admins);
    setOriginalAdminAccounts(JSON.parse(JSON.stringify(admins)));
  }, []);

  const handleChange = (e, index) => {
    const { name, value } = e.target;
    const updatedAccounts = [...adminAccounts];
    updatedAccounts[index][name] = value;
    setAdminAccounts(updatedAccounts);
  };

  const hasChanges = (index) =>
    JSON.stringify(adminAccounts[index]) !== JSON.stringify(originalAdminAccounts[index]);

  const handleUpdate = (index) => {
    if (!hasChanges(index)) return;

    setIsUpdating(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    setTimeout(() => {
      setSuccessMessage("Admin details updated successfully!");
      setOriginalAdminAccounts(JSON.parse(JSON.stringify(adminAccounts)));
      setIsUpdating(false);
    }, 800);
  };

  const closeModal = () => setIsModalOpen(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#f9f5f0]">
      <AdminHeader />

      <section className="flex-grow py-12 mx-auto max-w-screen-xl bg-white rounded-lg shadow-lg">
        <div className="px-6">
          <h1 className="text-3xl font-bold mb-8 text-center text-[#8c6e4f]">
            Manage Admin Accounts
          </h1>

          {successMessage && (
            <div className="mb-4 text-green-600 bg-green-100 p-4 rounded-lg text-center">
              {successMessage}
            </div>
          )}

          <div className="overflow-x-auto bg-white rounded-lg shadow-sm">
            <table className="min-w-full bg-white border border-gray-300 rounded-lg">
              <thead>
                <tr className="bg-[#8c6e4f] text-white">
                  <th className="px-6 py-3 text-lg">Username</th>
                  <th className="px-6 py-3 text-lg">First name</th>
                  <th className="px-6 py-3 text-lg">Last name</th>
                  <th className="px-6 py-3 text-lg">Email</th>
                  <th className="px-6 py-3 text-lg">Phone</th>
                  <th className="px-6 py-3 text-lg">Actions</th>
                </tr>
              </thead>
              <tbody>
                {adminAccounts.map((admin, index) => (
                  <tr key={admin.id} className="border-b hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm">
                      <input
                        type="text"
                        name="username"
                        disabled
                        value={admin.username}
                        className="border border-gray-300 px-2 py-1 rounded w-full"
                      />
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <input
                        type="text"
                        name="first_name"
                        value={admin.first_name}
                        onChange={(e) => handleChange(e, index)}
                        className="border border-gray-300 px-2 py-1 rounded w-full"
                      />
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <input
                        type="text"
                        name="last_name"
                        value={admin.last_name}
                        onChange={(e) => handleChange(e, index)}
                        className="border border-gray-300 px-2 py-1 rounded w-full"
                      />
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <input
                        type="email"
                        name="email"
                        value={admin.email}
                        onChange={(e) => handleChange(e, index)}
                        className="border border-gray-300 px-2 py-1 rounded w-full"
                      />
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <input
                        type="text"
                        name="phone"
                        value={admin.phone}
                        onChange={(e) => handleChange(e, index)}
                        className="border border-gray-300 px-2 py-1 rounded w-full"
                      />
                    </td>
                    <td className="px-6 py-4 text-sm text-center">
                      <button
                        onClick={() => handleUpdate(index)}
                        className={`px-6 py-2 rounded focus:outline-none focus:ring-2 
                          ${
                            hasChanges(index)
                              ? "bg-[#8c6e4f] text-white hover:bg-[#b69a6b] focus:ring-[#503e35]"
                              : "bg-gray-300 text-gray-600 cursor-not-allowed"
                          }`}
                        disabled={!hasChanges(index) || isUpdating}
                      >
                        {isUpdating ? "Updating..." : "Update"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {errorMessage && (
            <div className="mt-4 text-red-600 bg-red-100 p-4 rounded-lg text-center">
              {errorMessage}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default AdminAccount;
