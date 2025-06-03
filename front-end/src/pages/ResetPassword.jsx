import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export const ResetPassword = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const queryParams = new URLSearchParams(location.search);
    const token = queryParams.get("token");

    useEffect(() => {
        if (!token) {
            setError("Invalid or expired reset token.");
        }
    }, [token]);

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


    const handleResetPassword = async (e) => {
        e.preventDefault();

        const passwordValidationError = validatePassword(newPassword);
        if (passwordValidationError) {
            setError(passwordValidationError);
            setMessage("");
            return;
        }


        if (newPassword !== confirmPassword) {
            setError("Passwords do not match.");
            setMessage("");
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch("http://localhost:8081/api/password-resets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, newPassword }),
});


            const data = await response.json();

            if (data.success) {
                setMessage("Your password has been successfully reset.");
                setError("");
                setTimeout(() => navigate("/login"), 3000);
            } else {
                setError(data.error || "Failed to reset the password. Please try again.");
                setMessage("");
            }
        } catch (error) {
            console.error("Reset password error:", error);
            setError("Something went wrong. Please try again.");
            setMessage("");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col justify-center items-center h-screen bg-gradient-to-b from-[#4e3629] to-[#d2b48c] overflow-hidden">
            {/* Header Section */}
            <header className="absolute top-0 w-full bg-black bg-opacity-50 py-3 shadow-lg">
                <nav className="flex justify-between items-center px-12 max-w-5xl mx-auto">
                    <div className="text-white text-2xl font-bold">Vintage Auction</div>
                    <ul className="flex space-x-5 text-white font-bold text-lg">
                        <li><a href="/" className="hover:text-[#d2b48c]">Home</a></li>
                        <li><a href="/help" className="hover:text-[#d2b48c]">Help</a></li>
                    </ul>
                </nav>
            </header>

            {/* Reset Password Card */}
            <div className="bg-[#8b6c53] p-10 rounded-2xl shadow-2xl text-center w-96">
                <h1 className="text-[rgb(40,29,12)] text-2xl font-bold mb-8">RESET PASSWORD</h1>
                {message && <p className="text-green-500">{message}</p>}
                {error && <p className="text-red-500">{error}</p>}
                <form onSubmit={handleResetPassword}>
                    <label className="block text-left font-bold text-[rgb(40,29,12)] mb-1">New Password:</label>
                    <input
                        type="password"
                        placeholder="Enter your new password"
                        className="w-full p-3 mb-5 rounded-full shadow-md border-none bg-white"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                    />

                    <label className="block text-left font-bold text-[rgb(40,29,12)] mb-1">Confirm Password:</label>
                    <input
                        type="password"
                        placeholder="Confirm your new password"
                        className="w-full p-3 mb-5 rounded-full shadow-md border-none bg-white"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                    />

                    <button
                        type="submit"
                        className={`w-full p-3 bg-black text-white rounded-full font-bold cursor-pointer shadow-lg hover:bg-[rgb(158,121,90)] ${isLoading ? "opacity-50 cursor-not-allowed" : ""}`}
                        disabled={isLoading}
                    >
                        {isLoading ? "Resetting..." : "RESET PASSWORD"}
                    </button>
                </form>

                <p className="mt-5 text-black">
                    Remembered your password?{" "}
                    <button onClick={() => navigate("/login")} className="text-blue-600 font-bold hover:underline">
                        Login Now
                    </button>
                </p>
            </div>

            {/* Footer Section */}
            <footer className="absolute bottom-0 w-full bg-black bg-opacity-70 py-5 shadow-lg">
                <div className="max-w-5xl mx-auto flex justify-between flex-wrap text-white text-sm">
                    <div className="flex items-center space-x-2">
                        <i className='bx bx-phone text-[#d2b48c]'></i>
                        <span>Phone: +251-911-45-58-21</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <i className='bx bx-globe text-[#d2b48c]'></i>
                        <span>Website: <a href="#" className="text-[#d2b48c] hover:underline">www.vintageauction.com</a></span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <i className='bx bx-home-circle text-[#d2b48c]'></i>
                        <span>Address: Addis Ababa St., Any City</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <i className='bx bx-envelope text-[#d2b48c]'></i>
                        <span>E-Mail: <a href="mailto:vintageAuction@gmail.com" className="text-[#d2b48c] hover:underline">vintageAuction@gmail.com</a></span>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default ResetPassword;
