import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export const ForgotPassword = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const handleResetRequest = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch("http://localhost/vintage-auction/auction-backend/forgot-password.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });

            const data = await response.json();

            if (data.success) {
                setMessage("A password reset link has been sent to your email.");
                setError("");
            } else {
                setError(data.error || "Failed to send reset link. Please try again.");
                setMessage("");
            }
        } catch (error) {
            console.error("Reset request error:", error);
            setError("Something went wrong. Please try again.");
            setMessage("");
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

            {/* Forgot Password Card */}
            <div className="bg-[#8b6c53] p-10 rounded-2xl shadow-2xl text-center w-96">
                <h1 className="text-[rgb(40,29,12)] text-2xl font-bold mb-8">FORGOT PASSWORD</h1>
                {message && <p className="text-green-500">{message}</p>}
                {error && <p className="text-red-500">{error}</p>}
                <form onSubmit={handleResetRequest}>
                    <label className="block text-left font-bold text-[rgb(40,29,12)] mb-1">Email Address :</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        className="w-full p-3 mb-5 rounded-full shadow-md border-none bg-white"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <button type="submit" className="w-full p-3 bg-black text-white rounded-full font-bold cursor-pointer shadow-lg hover:bg-[rgb(158,121,90)]">
                        SEND RESET LINK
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

export default ForgotPassword;
