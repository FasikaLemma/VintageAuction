import { Modal } from 'antd';
import { useEffect, useState } from "react";
import { FaUser } from "react-icons/fa";
import AdminHeader from "../components/AdminHeader";
import Footer from "../components/Footer";
import Header from "../components/Header";

const Profile = () => {
    const [profile, setProfile] = useState({
        profile_picture: "",
        username: "",
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        address: "",
    });

    const [originalProfile, setOriginalProfile] = useState({});
    const [isUpdating, setIsUpdating] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const accessToken = localStorage.getItem("accessToken");
    const [isAdmin, setIsAdmin] = useState(null);
    const [previewImage, setPreviewImage] = useState("");
    const nameRegex = /^[A-Za-z]+$/;
    const phoneRegex = /^(0\d{9}|\+[\d]{12})$/;

    const [errors, setErrors] = useState({});

    useEffect(() => {
        const userDataString = localStorage.getItem("user");
        if (userDataString) {
            try {
                const userData = JSON.parse(userDataString);
                const role = userData?.role?.trim()?.toUpperCase();
                setIsAdmin(role === "ADMIN");
            } catch (error) {
                console.error("Error parsing user from localStorage:", error);
                setIsAdmin(false);
            }
        } else {
            setIsAdmin(false);
        }
    }, []);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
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
    setProfile((prev) => ({ ...prev, [name]: value }));

    // Live field-specific validation
    setErrors((prevErrors) => {
        const updatedErrors = { ...prevErrors };

        if (name === "firstName" && nameRegex.test(value)) {
            delete updatedErrors.firstName;
        }

        if (name === "lastName" && nameRegex.test(value)) {
            delete updatedErrors.lastName;
        }

        if (name === "username" && value.trim() !== "") {
            delete updatedErrors.username;
        }

        if (name === "phone" && (value === "" || phoneRegex.test(value))) {
            delete updatedErrors.phone;
        }

        return updatedErrors;
    });
};


    const hasChanges = () => {
        return JSON.stringify(profile) !== JSON.stringify(originalProfile) || selectedFile;
    };

    const handleUpdate = async () => {
    if (!hasChanges()) return;

    const validationErrors = {};

    if (!profile.firstName || !nameRegex.test(profile.firstName)) {
        validationErrors.firstName = "First name must contain only letters.";
    }

    if (!profile.lastName || !nameRegex.test(profile.lastName)) {
        validationErrors.lastName = "Last name must contain only letters.";
    }

    if (!profile.username.trim()) {
        validationErrors.username = "Username is required.";
    }

    if (profile.phone && !phoneRegex.test(profile.phone)) {
        validationErrors.phone = "Phone number must start with 0 or + and be valid.";
    }

    if (Object.keys(validationErrors).length > 0) {
        setErrors(validationErrors);
        return;
    }

    setErrors({});
    setIsUpdating(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
        const profilePayload = {
            username: profile.username,
            firstName: profile.firstName,
            lastName: profile.lastName,
            email: profile.email,
            phone: profile.phone,
            address: profile.address,
        };

        const responseProfile = await fetch("http://localhost:8081/api/users/profile", {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify(profilePayload),
        });

        const dataProfile = await responseProfile.json();

        if (!responseProfile.ok || dataProfile.status !== "success") {
            if (
                dataProfile.status === "error" &&
                dataProfile.data?.errorType === "IllegalArgumentException"
            ) {
                Modal.error({
                    title: "Update Failed",
                    content: dataProfile.data.exceptionMessage || "An unexpected error occurred",
                });
            } else {
                Modal.error({
                    title: "Update Failed",
                    content: dataProfile.message || "An unexpected error occurred",
                });
            }

            setIsUpdating(false);
            return;
        }

        if (selectedFile) {
            const formData = new FormData();
            formData.append("profile_picture", selectedFile);

            const responsePicture = await fetch("http://localhost:8081/api/users/profile/picture", {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
                body: formData,
            });

            const dataPicture = await responsePicture.json();

            if (!responsePicture.ok || dataPicture.status !== "success") {
                Modal.error({
                    title: "Picture Update Failed",
                    content: dataPicture.message || "Failed to update profile picture",
                });

                setIsUpdating(false);
                return;
            }

            if (dataPicture.profile_picture) {
                setProfile((prev) => ({ ...prev, profile_picture: dataPicture.profile_picture }));
            }
        }

        setOriginalProfile(JSON.parse(JSON.stringify(profile)));
        setSuccessMessage("Profile updated successfully!");
        setSelectedFile(null);
    } catch (error) {
        console.error("Error updating profile:", error);
        Modal.error({
            title: "Network Error",
            content: "Something went wrong. Please try again later.",
        });
    } finally {
        setIsUpdating(false);
    }
};

    useEffect(() => {
        return () => {
            if (previewImage) {
                URL.revokeObjectURL(previewImage);
            }
        };
    }, [previewImage]);

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            const imageUrl = URL.createObjectURL(file);
            setSelectedFile(file);
            setPreviewImage(imageUrl);
        }
    };

    if (isAdmin === null) {
        return (
            <div className="flex min-h-screen justify-center items-center text-2xl font-semibold">
                Loading...
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-screen bg-gradient-to-b from-[#d2b48c] to-[#4e3629]">
            {/* Sticky Header */}
            <div className="sticky top-0 z-10">
                {isAdmin ? <AdminHeader /> : <Header />}
            </div>

            {/* Scrollable Profile Section */}
            <div className="flex-1 overflow-y-auto py-4">
                <section className="mx-auto w-full max-w-2xl my-4 bg-white rounded-2xl shadow-2xl p-10">
                    <h1 className="text-4xl font-bold mb-8 text-center text-[#8c6e4f]">My Profile</h1>

                    <div className="flex justify-center mb-6 relative">
                        <label htmlFor="profile-upload" className="cursor-pointer">
                            {profile.profile_picture ? (
                                <img
                                    src={previewImage !== "" ? previewImage : `http://localhost:8081${profile.profile_picture}`}
                                    alt="Profile Preview"
                                    className="w-32 h-32 rounded-full object-cover shadow-md"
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
                            {errors.username && (
        <p className="text-red-600 text-sm mt-1">{errors.username}</p>
    )}
                        </div>

                        <div className="col-span-2">
                            <label className="block text-gray-700 font-semibold mb-1">First Name</label>
                            <input
                                type="text"
                                name="firstName"
                                value={profile.firstName}
                                onChange={handleChange}
                                className="border border-gray-300 px-4 py-3 rounded-lg w-full focus:ring-2 focus:ring-[#8c6e4f] focus:outline-none"
                            />
                            {errors.firstName && (
        <p className="text-red-600 text-sm mt-1">{errors.firstName}</p>
    )}
                        </div>

                        <div className="col-span-2">
                            <label className="block text-gray-700 font-semibold mb-1">Last Name</label>
                            <input
                                type="text"
                                name="lastName"
                                value={profile.lastName}
                                onChange={handleChange}
                                className="border border-gray-300 px-4 py-3 rounded-lg w-full focus:ring-2 focus:ring-[#8c6e4f] focus:outline-none"
                            />
                            {errors.lastName && (
        <p className="text-red-600 text-sm mt-1">{errors.lastName}</p>
    )}
                        </div>

                        <div className="col-span-2">
                            <label className="block text-gray-700 font-semibold mb-1">Email</label>
                            <input
                                type="text"
                                name="email"
                                value={profile.email}
                                readOnly
                                className="border border-gray-200 px-4 py-3 rounded-lg w-full bg-gray-100 text-gray-500 cursor-not-allowed focus:outline-none"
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
                            {errors.phone && (
        <p className="text-red-600 text-sm mt-1">{errors.phone}</p>
    )}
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
            </div>

            {/* Fixed Footer */}
            <div className="sticky bottom-0 z-10">
                <Footer />
            </div>
        </div>
    );
};

export default Profile;