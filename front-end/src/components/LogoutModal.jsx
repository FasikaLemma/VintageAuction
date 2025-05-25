import React from 'react';

const LogoutModal = ({ isOpen, onClose, onLogout }) => {
if (!isOpen) return null;

return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50 z-50">
    <div className="bg-white p-6 rounded-lg shadow-lg w-96 text-center relative z-50">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Confirm Logout</h2>
        <p className="text-gray-600">Are you sure you want to log out?</p>
        <div className="mt-6 flex justify-center gap-4">
        <button
            onClick={onLogout}
            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-700"
        >
            Yes, Logout
        </button>
        <button
            onClick={onClose}
            className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-700"
        >
            Cancel
        </button>
        </div>
    </div>
    </div>
);
};

export default LogoutModal;
