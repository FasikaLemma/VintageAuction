import axios from "axios";
import { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import '../App.css';
import LogoutModal from "../components/LogoutModal";
import ResetPasswordModal from "../components/ResetPasswordModal";
import { AuthContext } from "../context/AuthContext";

const AdminHeader = () => {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [isResetModalOpen, setIsResetModalOpen] = useState(false);
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
    const menuRef = useRef(null);
    const { user, logout, accessToken } = useContext(AuthContext);
 const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
const [swipingId, setSwipingId] = useState(null);

useEffect(() => {
    const fetchNotifications = async () => {
        if (!user || !accessToken) return;

        try {
            const response = await axios.get(`http://localhost:8081/api/notifications`, {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
                withCredentials: true,
            });
            setNotifications(response.data);
        } catch (error) {
            console.error("Failed to fetch notifications:", error);
        }
    };

    fetchNotifications();
}, [user, accessToken]);

const markNotificationAsRead = async (notificationId) => {
  try {
    setSwipingId(notificationId); // Trigger animation

    await axios.patch(
      `http://localhost:8081/api/notifications/mark-as-read/${notificationId}`,
      {},
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        withCredentials: true,
      }
    );

    setTimeout(() => {
      setNotifications((prev) =>
        prev
          .map((n) =>
            n.id === notificationId ? { ...n, isRead: true, swiped: true } : n
          )
          .filter((n) => !n.swiped)
      );
      setSwipingId(null);
    }, 500);
  } catch (error) {
    console.error("Failed to mark notification as read:", error);
  }
};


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
                    <img src="/images/Logo.jpg" alt="Vintage Auction Logo" className="w-12 h-12" />
                    <h1 className="text-2xl font-bold">Admin Dashboard</h1>
                </div>

                {/* Navigation Links */}
                <nav className="flex gap-6 text-lg flex-wrap">
                    <Link to="/admin" className="flex items-center gap-2 hover:text-[#c8b48a]">
                        <i className="fas fa-home"></i>
                        <span>Home</span>
                    </Link>
                </nav>

         {/* Admin Profile & Notifications */}
<div className="flex items-center gap-3">
    {/* User Icon & Dropdown */}
    <div className="relative" ref={menuRef}>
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

    {/* Notification Bell */}
<div className="relative">
  <button
    className="text-[#f8f4e3] hover:text-[#c8b48a] text-2xl"
    onClick={() => setShowNotifications((prev) => !prev)}
    aria-label="Notifications"
    title="Notifications"
  >
    <i className="fas fa-bell"></i>
    {notifications.some((n) => !n.isRead) && (
      <span className="absolute -top-1 -right-1 bg-red-500 rounded-full w-5 h-5 text-xs flex items-center justify-center text-white">
        {notifications.filter((n) => !n.isRead).length}
      </span>
    )}
  </button>

  {showNotifications && (
    <div className="absolute right-0 mt-2 w-80 bg-white text-black rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
      {notifications.length === 0 ? (
        <div className="px-4 py-2">No notifications</div>
      ) : (
[...notifications]
  .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  .map((notif) => (
         <div
  key={notif.id}
  className={`flex justify-between items-start px-4 py-2 hover:bg-gray-100 cursor-pointer transition-all duration-200 ${
    notif.isRead ? "opacity-60" : ""
  } ${swipingId === notif.id ? "swipe-left" : ""}`}
>

            <div
              className="flex-1 pr-2"
              onClick={() => {
                if (!notif.isRead) markNotificationAsRead(notif.id);
                if (notif.link) navigate(notif.link);
              }}
            >
              <div className="font-semibold">{notif.title}</div>
              <div className="text-sm">{notif.message}</div>
            </div>

            {!notif.isRead && (
              <button
                className="text-blue-600 text-xs ml-2 hover:underline"
                onClick={(e) => {
                  e.stopPropagation();
                  markNotificationAsRead(notif.id);
                }}
              >
                Mark as read
              </button>
            )}
          </div>
        ))
      )}
    </div>
  )}
</div>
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
