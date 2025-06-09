import axios from "axios";
import { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import '../App.css';
import DeleteModal from "../components/DeleteModal";
import LogoutModal from "../components/LogoutModal";
import ResetPasswordModal from "../components/ResetPasswordModal";
import { AuthContext } from "../context/AuthContext";
export const Header = () => {
    const navigate = useNavigate();
    const { user, logout, accessToken } = useContext(AuthContext);
    
    const [menuOpen, setMenuOpen] = useState(false);
    const [categoriesOpen, setCategoriesOpen] = useState(false);
    const [isResetModalOpen, setIsResetModalOpen] = useState(false);
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const menuRef = useRef(null);
    const categoriesRef = useRef(null);

    const [categories, setCategories] = useState([]);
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
    const fetchCategories = async () => {
        try {
            const response = await fetch("http://localhost:8081/api/categories", {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                },
            });

            if (!response.ok) {
                throw new Error("Failed to fetch categories");
            }

            const data = await response.json();
            setCategories(data);
        } catch (error) {
            console.error("Error fetching categories:", error);
        }
    };

    fetchCategories();
}, []);



    useEffect(() => {
        function handleClickOutside(event) {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setMenuOpen(false);
            }
            if (categoriesRef.current && !categoriesRef.current.contains(event.target)) {
                setCategoriesOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const [deleteError, setDeleteError] = useState("");

    const handleDeleteAccount = async () => {
  if (!accessToken) {
    setDeleteError("User is not authenticated.");
    return;
  }

  try {
    const response = await axios.delete(
      "http://localhost:8081/api/users/delete-account",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        withCredentials: true,
      }
    );

    if (response.data.status === "success") {
      
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");

      logout(); 
      setIsDeleteModalOpen(false);
      navigate("/");
    } else {
      setDeleteError(response.data.message || "Failed to delete account.");
    }
  } catch (error) {
    console.error("Error deleting account:", error);
    setDeleteError(
      error.response?.data?.message ||
        "An error occurred while deleting the account."
    );
  }
};



    return (
        <>
            <header className="flex justify-between items-center bg-[#503e35] text-[#f8f4e3] py-4 px-8">
                {/* Logo */}
                <div className="flex items-center gap-3">
                    <img src="/images/Logo.jpg" alt="Vintage Auction Logo" className="w-12 h-12" />
                    <h1 className="text-2xl font-bold">Vintage Auction</h1>
                </div>
        
                {/* Right Section: Categories Menu & Authentication */}
                <div className="flex items-center gap-4 ml-auto">

                    <nav className="flex gap-6 text-lg flex-wrap">
                        <Link to="/" className="flex items-center gap-2 hover:text-[#c8b48a]">
                            <i className="fas fa-home"></i> {/* Home Icon */}
                            <span>Home</span>
                        </Link>
                    </nav>

                    <div
                        className="relative"
                        ref={categoriesRef}
                    >
                        <button
                        className="text-[#f8f4e3] px-4 py-2 rounded-full hover:text-[#ffefb6eb]"
                        onClick={() => setCategoriesOpen(!categoriesOpen)}
                        >
                        <i className="fas fa-bars text-2xl"></i>
                        </button>


                        {/* Dropdown Menu */}
                    {categoriesOpen && (
                        
                        <div className="absolute right-0 mt-2 w-48 bg-white text-black rounded-lg shadow-lg z-50">
                           <Link
                          to="/"
                          className="block px-4 py-2 hover:bg-gray-200 font-semibold"
                          onClick={() => setCategoriesOpen(false)}
                      >
                          All
                      </Link>
                      {Array.isArray(categories) && categories.map((category) => (
                          <Link
                              key={category.id}
                              to={`/category/${category.id}`}
                              className="block px-4 py-2 hover:bg-gray-200"
                              onClick={() => setCategoriesOpen(false)}
                          >
                              {category.name}
                          </Link>
                      ))}


                        </div>
                    
                    )}
                                        </div>

{user ? (
  <div className="flex items-center gap-3">
    {/* User Icon and Dropdown Menu */}
    <div className="relative" ref={menuRef}>
      <button
        className="flex items-center gap-2 text-[#f8f4e3] px-4 py-2 rounded-full hover:text-[#ffefb6eb]"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <i className="fas fa-user-circle text-2xl"></i>
        <span className="hidden md:inline">{user.name}</span>
      </button>

      {/* User Dropdown */}
      {menuOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white text-black rounded-lg shadow-lg z-50">
          <Link
            to="/profile"
            className="block px-4 py-2 hover:bg-gray-200"
            onClick={() => setMenuOpen(false)}
          >
            My Profile
          </Link>
          <Link
            to="/my-bids"
            className="block px-4 py-2 hover:bg-gray-200"
            onClick={() => setMenuOpen(false)}
          >
            My Bids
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
            Logout
          </button>
          <button
            onClick={() => setIsDeleteModalOpen(true)}
            className="block w-full text-left px-4 py-2 text-red-600 hover:bg-gray-200"
          >
            Delete Account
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
    if (notif.link) {
      navigate(notif.link);
    }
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
) : (
  <>
    <button
      onClick={() => navigate("/login")}
      className="bg-[#c8b48a] text-[#3b3024] px-4 py-2 rounded-full hover:bg-[#5e4c3a] hover:text-[#f8f4e3]"
    >
      Login
    </button>
    <button
      onClick={() => navigate("/register")}
      className="bg-[#c8b48a] text-[#3b3024] px-4 py-2 rounded-full hover:bg-[#5e4c3a] hover:text-[#f8f4e3]"
    >
      Register
    </button>
  </>
)}

                </div>
            </header>

            {/* Modals */}
            <ResetPasswordModal isOpen={isResetModalOpen} onClose={() => setIsResetModalOpen(false)} accessToken={localStorage.getItem("accessToken")} />
            <LogoutModal
                isOpen={isLogoutModalOpen}
                onClose={() => setIsLogoutModalOpen(false)}
                onLogout={() => {
                    logout();
                    setIsLogoutModalOpen(false);
                    navigate("/");
                }}
            />
            <DeleteModal 
                isOpen={isDeleteModalOpen} 
                onClose={() => setIsDeleteModalOpen(false)} 
                onDelete={handleDeleteAccount} 
                errorMessage={deleteError}
            />
        </>
    );
};

export default Header;
