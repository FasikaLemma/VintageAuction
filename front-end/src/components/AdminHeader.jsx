import { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import LogoutModal from "../components/LogoutModal";
import ResetPasswordModal from "../components/ResetPasswordModal";
import { AuthContext } from "../context/AuthContext";

const AdminHeader = () => {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [isResetModalOpen, setIsResetModalOpen] = useState(false);
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
    const menuRef = useRef(null);
    const { logout } = useContext(AuthContext);

    useEffect(() => {
        function handleClickOutside(event) {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setMenuOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    return (
        <>
            <header className="flex flex-wrap justify-between items-center bg-[#503e35] text-[#f8f4e3] py-4 px-8">
                {/* Logo */}
                <div className="flex items-center gap-3">
                    <img src="images/Logo.jpg" alt="Vintage Auction Logo" className="w-12 h-12" />
                    <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                </div>

                {/* Navigation Links */}
                <nav className="flex gap-6 text-lg flex-wrap">
                    <Link to="/admin" className="flex items-center gap-2 hover:text-[#c8b48a]">
                        <i className="fas fa-home"></i>
                        <span>Home</span>
                    </Link>
                </nav>

                {/* Admin Profile & Logout */}
                <div className="relative" ref={menuRef}  
                // onMouseEnter={() => setMenuOpen(true)}
                // onMouseLeave={() => setMenuOpen(false)}
                >
                    <button
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="flex items-center gap-2 text-[#f8f4e3] px-4 py-2 rounded-full hover:text-[#ffefb6eb]"
                    >
                        <i className="fas fa-user-circle text-2xl"></i>
                        <span>Admin</span>
                    </button>

                    {/* Dropdown Menu */}
                    {menuOpen && (
                        <div className="absolute right-0 mt-2 w-48 bg-white text-black rounded-lg shadow-lg z-50">
                            <Link
                                to="/profile"
                                className="block px-4 py-2 hover:bg-gray-200"
                                onClick={() => setMenuOpen(false)}
                            >
                                Profile
                            </Link>
                            <Link
                                to="/sell-item"
                                className="block px-4 py-2 hover:bg-gray-200"
                                onClick={() => setMenuOpen(false)}
                            >
                                Upload
                            </Link>
                            <Link
                                to="/faqs"
                                className="block px-4 py-2 hover:bg-gray-200"
                                onClick={() => setMenuOpen(false)}
                            >
                                Manage FaQs
                            </Link>
                            <Link
                                to="/manage-categories"
                                className="block px-4 py-2 hover:bg-gray-200"
                                onClick={() => setMenuOpen(false)}
                            >
                                Manage Categories
                            </Link>
                            <button
                                onClick={() => setIsResetModalOpen(true)}
                                className="block w-full text-left px-4 py-2 hover:bg-gray-200"
                            >
                                Change Password
                            </button>
                            <button
                                onClick={() => setIsLogoutModalOpen(true)}
                                className="block w-full text-left px-4 py-2 hover:bg-gray-200"
                            >
                                Log Out
                            </button>
                        </div>
                    )}
                </div>
            </header>

            {/* Reset Password Modal */}
            <ResetPasswordModal isOpen={isResetModalOpen} onClose={() => setIsResetModalOpen(false)} accessToken={localStorage.getItem("accessToken")} />

            {/* Logout Confirmation Modal */}
            <LogoutModal
                isOpen={isLogoutModalOpen}
                onClose={() => setIsLogoutModalOpen(false)}
                onLogout={() => {
                    logout();
                    navigate("/login");
                }}
            />
        </>
    );
};

export default AdminHeader;
