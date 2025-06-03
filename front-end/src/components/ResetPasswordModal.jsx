import { useEffect, useState } from "react";

const ResetPasswordModal = ({ isOpen, onClose, accessToken }) => {
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmNewPassword, setConfirmNewPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const resetForm = () => {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmNewPassword("");
        setError("");
        setSuccess("");
    };

    useEffect(() => {
        if (isOpen) {
            resetForm(); // Reset when modal first opens
        }
    }, [isOpen]);

    const validatePassword = (password) => {
    const minLength = 8;
    const uppercase = /[A-Z]/;
    const lowercase = /[a-z]/;
    const digit = /[0-9]/;
    const specialChar = /[!@#$%^&*]/;

    if (password.length < minLength) return "Password must be at least 8 characters.";
    if (!uppercase.test(password)) return "Password must include at least one uppercase letter.";
    if (!lowercase.test(password)) return "Password must include at least one lowercase letter.";
    if (!digit.test(password)) return "Password must include at least one number.";
    if (!specialChar.test(password)) return "Password must include at least one special character (!@#$%^&*).";
    return "";
};

    const handleSubmit = async (e) => {
        e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword !== confirmNewPassword) {
        setError("New passwords do not match.");
        return;
    }

    const validationError = validatePassword(newPassword);
    if (validationError) {
        setError(validationError);
        return;
    }

        try {
            const response = await fetch("http://localhost:8081/api/users/change-password", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({
                    current_password: currentPassword,
                    new_password: newPassword,
                }),
            });

            const data = await response.json();

            if (data.status === "success") {
                setSuccess(data.message);

                setTimeout(() => {
                    onClose();
                    resetForm(); // Make sure to reset after close
                }, 2000);
            } else {
                setError(data.message || "Password update failed.");
            }
        } catch (error) {
            setError("Something went wrong. Please try again.");
        }
    };

    const handleClose = () => {
        onClose();
        resetForm(); // Clear fields even if user clicks cancel
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md mx-4 md:mx-0">
                <h2 className="text-xl font-bold mb-4 text-center">Change Password</h2>

                {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                {success && <p className="text-green-500 text-sm text-center">{success}</p>}

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block mb-1 text-gray-700">Current Password</label>
                        <input
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]"
                            placeholder="Enter current password"
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block mb-1 text-gray-700">New Password</label>
                        <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]"
                            placeholder="Enter new password"
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block mb-1 text-gray-700">Confirm New Password</label>
                        <input
                            type="password"
                            value={confirmNewPassword}
                            onChange={(e) => setConfirmNewPassword(e.target.value)}
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B4513]"
                            placeholder="Re-enter new password"
                            required
                        />
                    </div>

                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="bg-[#5e4c3a] text-[#f8f4e3] px-4 py-2 rounded-lg hover:bg-[#c8b48a] hover:text-[#3b3024] transition"
                        >
                            Update Password
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ResetPasswordModal;
