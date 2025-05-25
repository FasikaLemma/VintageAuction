import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export const Login = () => {
    const navigate = useNavigate();
    const { login } = useContext(AuthContext);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch("http://localhost:8081/api/auth/login", {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            if (!response.ok) {
                throw new Error("Login failed");
            }

            const data = await response.json();

            if (data.success) {
                login(data.user);
                if (data.redirect === "admin") {
                    navigate("/admin");
                } else {
                    navigate("/dashboard");
                }
            } else {
                setError(data.error || "Invalid email or password");
            }
        } catch (error) {
            console.error("Login error:", error);
            setError("Login failed. Please try again.");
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
                        {/* <li><a href="/dashboard" className="hover:text-[#d2b48c]">Dashboard</a></li> */}
                    </ul>
                </nav>
            </header>

            <div className="bg-[#8b6c53] p-10 rounded-2xl shadow-2xl text-center w-96">
                <h1 className="text-[rgb(40,29,12)] text-2xl font-bold mb-8">LOGIN TO YOUR ACCOUNT</h1>
                {error && <p className="text-red-500">{error}</p>}
                <form onSubmit={handleLogin}>
                    
                    <label className="block text-left font-bold text-[rgb(40,29,12)] mb-1">Email Address :</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        className="w-full p-3 mb-5 rounded-full shadow-md border-none bg-white"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />

                    <label className="block text-left font-bold text-[rgb(40,29,12)] mb-1">Password :</label>
                    <input
                        type="password"
                        placeholder="Enter your password"
                        className="w-full p-3 mb-5 rounded-full shadow-md border-none bg-white"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit" className="w-full p-3 bg-black text-white rounded-full font-bold cursor-pointer shadow-lg hover:bg-[rgb(158,121,90)]">
                        LOGIN
                    </button>

                    <p className="mt-3 text-black">
                        <button 
                            onClick={() => navigate("/forgot-password")} 
                            className="text-[#302316] font-bold hover:text-[#5e4c3a] hover:underline"
                        >
                            Forgot Password?
                        </button>
                    </p>
                </form>

                <p className="mt-5 text-black">
                    Do not have an account?{" "}
                    <button 
                        onClick={() => navigate("/register")} 
                        className="text-[#302316] font-bold hover:text-[#5e4c3a] hover:underline"
                    >
                        Sign Up Now
                    </button>
                </p>
            </div>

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

export default Login;
