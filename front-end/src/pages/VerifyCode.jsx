import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export const VerifyCode = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const email = location.state?.email || "";

    const [code, setCode] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    if (!email) {
        navigate("/register-send-code");
        return null; 
    }

    const handleVerify = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch("http://localhost:8081/api/verification/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, code }),
            });

            const text = await response.text();

            if (response.ok) {
                setMessage(text || "Email successfully verified.");
                setError("");
                setTimeout(() => navigate("/register", { state: { email } }), 2000);
            } else {
                setError(text || "Verification failed.");
                setMessage("");
            }

        } catch (err) {
            console.error("Verification error:", err);
            setError("Something went wrong. Please try again.");
            setMessage("");
        }
    };

    return (
        <div className="flex flex-col justify-center items-center h-screen bg-gradient-to-b from-[#4e3629] to-[#d2b48c] overflow-hidden">
            {/* Header */}
            <header className="absolute top-0 w-full bg-black bg-opacity-50 py-3 shadow-lg">
                <nav className="flex justify-between items-center px-12 max-w-5xl mx-auto">
                    <div className="text-white text-2xl font-bold">Vintage Auction</div>
                    <ul className="flex space-x-5 text-white font-bold text-lg">
                        <li><a href="/" className="hover:text-[#d2b48c]">Home</a></li>
                        <li><a href="/help" className="hover:text-[#d2b48c]">Help</a></li>
                    </ul>
                </nav>
            </header>

            {/* Verification Form */}
            <div className="bg-[#8b6c53] p-10 rounded-2xl shadow-2xl text-center w-96">
                <h1 className="text-[rgb(40,29,12)] text-2xl font-bold mb-8">VERIFY EMAIL</h1>

                {/* Optional: show email for user's info */}
                <p className="mb-4 text-[rgb(40,29,12)]">Verifying: <span className="font-semibold">{email}</span></p>

                {message && <p className="text-green-500">{message}</p>}
                {error && <p className="text-red-500">{error}</p>}

                <form onSubmit={handleVerify}>
                    <input
                        type="text"
                        className="w-full p-3 mb-5 rounded-full shadow-md bg-white"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="Enter verification code"
                        required
                    />
                    <button type="submit" className="w-full p-3 bg-black text-white rounded-full font-bold cursor-pointer shadow-lg hover:bg-[rgb(158,121,90)]">
                        VERIFY CODE
                    </button>
                </form>

                <p className="mt-5 text-black">
                    Didn't get the code?{" "}
                    <button onClick={() => navigate("/register-send-code")} className="text-blue-600 font-bold hover:underline">
                        Resend
                    </button>
                </p>
            </div>

            {/* Footer */}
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

export default VerifyCode;
