import { useEffect, useState } from "react";
import { FaUser } from "react-icons/fa";
import Footer from "../components/Footer";
import Header from "../components/Header";

const Profile = () => {
    const [profile, setProfile] = useState({
        profile_picture: "",
        username: "",
        first_name: "",
        last_name: "",
        email: "",
        phone: "",
        address: "",
    });

    const [originalProfile, setOriginalProfile] = useState({});
    const [isUpdating, setIsUpdating] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);

useEffect(() => {
    const fetchProfile = async () => {
        try {
            const accessToken = localStorage.getItem("accessToken"); // or wherever you store it

            if (!accessToken) {
                console.error("No access token found");
                return;
            }

            const response = await fetch("http://localhost:8081/api/users/profile", {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${accessToken}`,
                },
            });

            const data = await response.json();

            if (!response.ok) {
                console.error("Server error:", data?.message || response.statusText);
                return;
            }

            if (data.status === "success") {
                setProfile(data.user);
                setOriginalProfile(JSON.parse(JSON.stringify(data.user)));
            } else {
                console.error("API response status not success:", data.message);
            }
        } catch (error) {
            console.error("Error fetching profile:", error);
        }
    };

    fetchProfile();
}, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProfile({ ...profile, [name]: value });
    };

    const hasChanges = () => {
        return JSON.stringify(profile) !== JSON.stringify(originalProfile) || selectedFile;
    };

    const handleUpdate = async () => {
        if (!hasChanges()) return;

        setIsUpdating(true);
        setErrorMessage(null);
        setSuccessMessage(null);

        try {
            const formData = new FormData();
            formData.append("username", profile.username);
            formData.append("first_name", profile.first_name);
            formData.append("last_name", profile.last_name);
            formData.append("phone", profile.phone);
            formData.append("address", profile.address);
            if (selectedFile) {
                formData.append("profile_picture", selectedFile);
            }

            const response = await fetch("http://localhost/vintage-auction/auction-backend/updateProfile.php", {
                method: "POST",
                credentials: "include",
                body: formData,
            });

            const data = await response.json();

            if (data.status === "success") {
                setSuccessMessage("Profile updated successfully!");
                setOriginalProfile(JSON.parse(JSON.stringify(profile)));
                if (data.profile_picture) {
                    setProfile((prev) => ({ ...prev, profile_picture: data.profile_picture }));
                }
            } else {
                setErrorMessage("Failed to update profile");
            }
        } catch (error) {
            console.error("Error updating profile:", error);
            setErrorMessage("Error updating profile.");
        } finally {
            setIsUpdating(false);
        }
    };

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setSelectedFile(file);
            const imageUrl = URL.createObjectURL(file);
            setProfile((prev) => ({ ...prev, profile_picture: imageUrl }));
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#d2b48c] to-[#4e3629]">
            <Header />
            <section className="flex-grow py-12 mx-auto w-full max-w-2xl mb-4 mt-4 bg-white rounded-2xl shadow-2xl p-10">
                <h1 className="text-4xl font-bold mb-8 text-center text-[#8c6e4f]">My Profile</h1>

                <div className="flex justify-center mb-6 relative">
                    <label htmlFor="profile-upload" className="cursor-pointer">
                        {profile.profile_picture ? (
<img 
  src={`http://localhost:8081${profile.profile_picture}`}
                                alt="Profile" 
                                className="w-28 h-28 rounded-full object-cover border-4 border-gray-300"
                            />
                        ) : (
                            <div className="w-28 h-28 flex items-center justify-center rounded-full bg-gray-200 border-4 border-gray-300">
                                <FaUser className="text-gray-600 text-5xl" />
                            </div>
                        )}
                    </label>
                    <input
                        id="profile-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                    />
                </div>

                {successMessage && (
                    <div className="mb-4 text-green-700 bg-green-100 p-3 rounded-lg text-center border border-green-400">
                        {successMessage}
                    </div>
                )}

                <div className="grid grid-cols-2 gap-4">

                    <div className="col-span-2">
                        <label className="block text-gray-700 font-semibold mb-1">Username</label>
                        <input
                            type="text"
                            name="username"
                            value={profile.username}
                            onChange={handleChange}
                            className="border border-gray-300 px-4 py-3 rounded-lg w-full focus:ring-2 focus:ring-[#8c6e4f] focus:outline-none"
                        />
                    </div>

                    <div className="col-span-2">
                        <label className="block text-gray-700 font-semibold mb-1">First Name</label>
                        <input
                            type="text"
                            name="first_name"
                            value={profile.first_name}
                            onChange={handleChange}
                            className="border border-gray-300 px-4 py-3 rounded-lg w-full focus:ring-2 focus:ring-[#8c6e4f] focus:outline-none"
                        />
                    </div>

                    <div className="col-span-2">
                        <label className="block text-gray-700 font-semibold mb-1">Last Name</label>
                        <input
                            type="text"
                            name="last_name"
                            value={profile.last_name}
                            onChange={handleChange}
                            className="border border-gray-300 px-4 py-3 rounded-lg w-full focus:ring-2 focus:ring-[#8c6e4f] focus:outline-none"
                        />
                    </div>

                    <div className="col-span-2">
                        <label className="block text-gray-700 font-semibold mb-1">Phone Number</label>
                        <input
                            type="text"
                            name="phone"
                            value={profile.phone}
                            onChange={handleChange}
                            className="border border-gray-300 px-4 py-3 rounded-lg w-full focus:ring-2 focus:ring-[#8c6e4f] focus:outline-none"
                        />
                    </div>

                    <div className="col-span-2">
                        <label className="block text-gray-700 font-semibold mb-1">Address</label>
                        <input
                            type="text"
                            name="address"
                            value={profile.address}
                            onChange={handleChange}
                            className="border border-gray-300 px-4 py-3 rounded-lg w-full focus:ring-2 focus:ring-[#8c6e4f] focus:outline-none"
                        />
                    </div>

                    <div className="col-span-2 flex justify-center">
                        <button
                            onClick={handleUpdate}
                            className={`px-12 py-3 rounded-lg font-bold transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                                hasChanges()
                                    ? "bg-[#8c6e4f] text-white hover:bg-[#b69a6b] focus:ring-[#503e35]"
                                    : "bg-gray-300 text-gray-600 cursor-not-allowed"
                            }`}
                            disabled={!hasChanges() || isUpdating}
                        >
                            {isUpdating ? "Updating..." : "Update Profile"}
                        </button>
                    </div>
                </div>
            </section>
            <Footer />
        </div>
    );
};

export default Profile;
