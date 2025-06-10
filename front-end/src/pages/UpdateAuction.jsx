import { useEffect, useState } from "react";
import { FaUpload } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import AdminHeader from "../components/AdminHeader";
import Footer from "../components/Footer";

const UpdateAuction = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const accessToken = localStorage.getItem("accessToken");

    const [auction, setAuction] = useState({
        title: "",
        description: "",
        startingPrice: "",
        endTime: "",
        image: "",
    });

    const [originalAuction, setOriginalAuction] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState("");
const [fieldErrors, setFieldErrors] = useState({});

    useEffect(() => {
        const fetchAuction = async () => {
            try {
                const response = await fetch(`http://localhost:8081/api/auctions/${id}`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${accessToken}`,
                    },
                });

                const result = await response.json();

                if (!response.ok || result.status !== "success" || !result.data) {
                    throw new Error(result.message || "Invalid data format received.");
                }

                const auctionData = result.data;

                const formattedAuction = {
                    id: auctionData.id,
                    title: auctionData.title || "",
                    description: auctionData.description || "",
                    startingPrice: auctionData.startingPrice?.toString() || "",
                    endTime: auctionData.endTime ? auctionData.endTime.slice(0, 16) : "",
                    image: auctionData.image || "",
                };

                setAuction(formattedAuction);
                setOriginalAuction(formattedAuction);
            } catch (error) {
                console.error("Error fetching auction:", error);
                setError(error.message || "Unknown error occurred while fetching auction.");
            } finally {
                setLoading(false);
            }
        };
        fetchAuction();
    }, [id]);

    const handleChange = (e) => {
        setAuction({ ...auction, [e.target.name]: e.target.value });
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const imageUrl = URL.createObjectURL(file);
        setAuction((prev) => ({ ...prev, image: imageUrl }));
        setSelectedFile(file);
    };

    const hasChanged = () => {
        if (!originalAuction) return false;
        const fields = ["title", "description", "startingPrice", "endTime"];
        for (const field of fields) {
            if (auction[field] !== originalAuction[field]) return true;
        }
        if (selectedFile) return true;
        return false;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
setSuccessMessage("");
setFieldErrors({}); 

const errors = {};
const now = new Date();
const selectedEndTime = new Date(auction.endTime);

// if (selectedEndTime <= now) {
//     errors.endTime = "End time must be in the future.";
// }

if (parseFloat(auction.startingPrice) < 100) {
    errors.startingPrice = "Starting price must be at least 100 ETB.";
}

if (Object.keys(errors).length > 0) {
    setFieldErrors(errors);
    return;
}


        try {
            const updateData = {
                title: auction.title,
                description: auction.description,
                startingPrice: parseFloat(auction.startingPrice),
                endTime: auction.endTime,
            };

            const response = await fetch(`http://localhost:8081/api/auctions/${id}`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${accessToken}`,
                },
                body: JSON.stringify(updateData),
            });

            const data = await response.json();

            if (!response.ok || data.status !== "success") {
                throw new Error(data.message || "Failed to update auction details.");
            }

            if (selectedFile) {
                const formData = new FormData();
                formData.append("image", selectedFile);

                const imageResponse = await fetch(`http://localhost:8081/api/auctions/${id}/image`, {
                    method: "PATCH",
                    headers: {
                        "Authorization": `Bearer ${accessToken}`,
                    },
                    body: formData,
                });

                const imageData = await imageResponse.json();

                if (!imageResponse.ok || imageData.status !== "success") {
                    throw new Error(imageData.message || "Failed to upload image.");
                }
            }

            setSuccessMessage("Auction updated successfully!");
            setTimeout(() => navigate("/admin"), 2000);
        } catch (error) {
            setError(error.message || "Error updating auction.");
            console.error(error);
        }
    };

    return (
        <>
            <AdminHeader />
            <section className="min-h-screen flex items-center justify-center bg-gray-100 py-10">
                <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-2xl">
                    <h2 className="text-3xl font-bold text-center text-[#8c6e4f] mb-6">Update Auction</h2>

                    {loading ? (
                        <p className="text-center text-gray-600">Loading auction details...</p>
                    ) : error ? (
                        <p className="text-center text-red-500">{error}</p>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="flex flex-col items-center">
                                <img
                                    src={selectedFile ? URL.createObjectURL(selectedFile) : `http://localhost:8081${auction.image}`}
                                    alt={auction.title}
                                    className="w-full h-48 object-cover rounded-lg mb-3 shadow-md"
                                />
                                <label htmlFor="imageUpload" className="cursor-pointer flex items-center gap-2 bg-[#8c6e4f] text-white px-4 py-2 rounded-lg shadow hover:bg-[#7a5d3f]">
                                    <FaUpload />
                                    Upload Image
                                </label>
                                <input
                                    type="file"
                                    id="imageUpload"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    className="hidden"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold">Title</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={auction.title}
                                    onChange={handleChange}
                                    required
                                    className="w-full border px-4 py-2 rounded shadow"
                                />
                            </div>

                            <div>
                                <label className="block font-semibold">Description</label>
                                <textarea
                                    name="description"
                                    value={auction.description}
                                    onChange={handleChange}
                                    required
                                    className="w-full border px-4 py-2 rounded shadow"
                                />
                            </div>

                            <div>
                               <label className="block font-semibold">Starting Price</label>
                                <input
                                    type="number"
                                    name="startingPrice"
                                    value={auction.startingPrice}
                                    onChange={handleChange}
                                    required
                                    className="w-full border px-4 py-2 rounded shadow"
                                />
                                {fieldErrors.startingPrice && (
                                    <p className="text-red-500 text-sm mt-1">{fieldErrors.startingPrice}</p>
                                )}

                            </div>

                            <div>
                                <label className="block font-semibold">End Time</label>
                            <input
                                type="datetime-local"
                                name="endTime"
                                value={auction.endTime}
                                onChange={handleChange}
                                min={originalAuction?.endTime}
                                required
                                className="w-full border px-4 py-2 rounded shadow"
                            />
                            {fieldErrors.endTime && (
                                <p className="text-red-500 text-sm mt-1">{fieldErrors.endTime}</p>
                            )}

                            </div>

                            {successMessage && (
                                <p className="text-green-600 text-center">{successMessage}</p>
                            )}

                            <div className="flex justify-center items-center gap-4">
                                <button
                                    type="submit"
                                    disabled={!hasChanged()}
                                    className={`px-6 py-2 rounded-lg shadow-md text-white ${
                                        hasChanged()
                                            ? "bg-[#5e4c3a] hover:bg-[#504335]"
                                            : "bg-gray-400 cursor-not-allowed"
                                    }`}
                                >
                                    Update Auction
                                </button>
                                <button
                                    type="button"
                                    onClick={() => navigate("/admin")}
                                    className="bg-gray-500 text-white px-14 py-2 rounded-lg shadow-md hover:bg-gray-600"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </section>
            <Footer />
        </>
    );
};

export default UpdateAuction;
