import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export const Login = () => {
    const navigate = useNavigate();
    const { login } = useContext(AuthContext);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const handleLogin = (e) => {
        e.preventDefault();
        const loggedInUser = login(email, password);

        if (loggedInUser) {
            navigate(loggedInUser.role === "admin" ? "/admin" : "/dashboard");
        } else {
            setError("Invalid email or password");
        }
    };

    return (
        <div className="flex flex-col justify-center items-center h-screen bg-gradient-to-b from-[#4e3629] to-[#d2b48c]">
            <div className="bg-[#8b6c53] p-10 rounded-2xl shadow-2xl text-center w-96">
                <h1 className="text-[rgb(40,29,12)] text-2xl font-bold mb-8">LOGIN TO YOUR ACCOUNT</h1>
                {error && <p className="text-red-500 mb-4">{error}</p>}
                <form onSubmit={handleLogin}>
                    <label className="block text-left font-bold mb-1">Email Address :</label>
                    <input
                        type="email"
                        className="w-full p-3 mb-5 rounded-full"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <label className="block text-left font-bold mb-1">Password :</label>
                    <input
                        type="password"
                        className="w-full p-3 mb-5 rounded-full"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <button type="submit" className="w-full p-3 bg-black text-white rounded-full font-bold">
                        LOGIN
                    </button>
                </form>

                {/* Dummy user info */}
                <div className="mt-8 text-left text-sm text-white bg-black bg-opacity-30 p-4 rounded-xl">
                    <p><span className="font-semibold">User:</span> user@gmail.com / 123456</p>
                    <p><span className="font-semibold">Admin:</span> admin@gmail.com / admin123</p>
                </div>
            </div>
        </div>
    );
};

export default Login;
