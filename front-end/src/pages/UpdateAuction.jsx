    import React, { useEffect, useState } from "react";
import { FaUpload } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import AdminHeader from "../components/AdminHeader";
import Footer from "../components/Footer";

    const UpdateAuction = () => {
        const { id } = useParams();
        const navigate = useNavigate();

        const [auction, setAuction] = useState({
            title: "",
            description: "",
            starting_price: "",
            end_time: "",
            image_url: "",
        });

        const [loading, setLoading] = useState(true);
        const [error, setError] = useState(null);
        const [successMessage, setSuccessMessage] = useState("");

        useEffect(() => {
            const fetchAuction = async () => {
                try {
                    const response = await fetch("http://localhost/vintage-auction/auction-backend/getAuctions.php");
                    const data = await response.json();

                    if (data.status === "success" && Array.isArray(data.auctions)) {
                        const auctionData = data.auctions.find(item => item.id == id);
                        if (auctionData) {
                            setAuction(auctionData);
                        } else {
                            setError("Auction not found.");
                        }
                    } else {
                        setError("Failed to load auction details.");
                    }
                } catch (error) {
                    setError("Error fetching auction details.");
                    console.error(error);
                } finally {
                    setLoading(false);
                }
            };

            fetchAuction();
        }, [id]);

        const handleChange = (e) => {
            setAuction({ ...auction, [e.target.name]: e.target.value });
        };
        const [selectedFile, setSelectedFile] = useState(null); // Add state for file

        const handleImageUpload = (e) => {
            const file = e.target.files[0];
            if (!file) return;
        
            const imageUrl = URL.createObjectURL(file);
            setAuction((prevAuction) => ({ ...prevAuction, image_url: imageUrl }));
            setSelectedFile(file); // Store the actual file
        };
        
        

        const handleSubmit = async (e) => {
            e.preventDefault();
        
            const formData = new FormData();
            formData.append("id", auction.id);
            formData.append("title", auction.title);
            formData.append("description", auction.description);
            formData.append("starting_price", auction.starting_price);
            formData.append("end_time", auction.end_time);
            
            if (selectedFile) {
                formData.append("image", selectedFile);
            }
        
            try {
                const response = await fetch("http://localhost/vintage-auction/auction-backend/updateAuction.php", {
                    method: "POST",
                    body: formData,
                });
        
                const data = await response.json();
        
                if (data.status === "success") {
                    setSuccessMessage("Auction updated successfully!");
                    setTimeout(() => navigate("/admin"), 2000);
                } else {
                    setError(data.message || "Failed to update auction.");
                }
            } catch (error) {
                setError("Error updating auction.");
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

                        {/* Image Upload Preview */}
                        <div className="flex flex-col items-center">
                            <img
                                src={selectedFile ? URL.createObjectURL(selectedFile) : `http://localhost/vintage-auction/auction-backend/${auction.image}`}
                                alt={auction.title}
                                className="w-full h-48 object-cover rounded-lg mb-3 shadow-md"
                            />

                            {/* Upload New Image */}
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
                                        name="starting_price"
                                        value={auction.starting_price}
                                        onChange={handleChange}
                                        required
                                        className="w-full border px-4 py-2 rounded shadow"
                                    />
                                </div>

                                <div>
                                    <label className="block font-semibold">End Time</label>
                                    <input
                                        type="datetime-local"
                                        name="end_time"
                                        value={auction.end_time}
                                        onChange={handleChange}
                                        required
                                        className="w-full border px-4 py-2 rounded shadow"
                                    />
                                </div>

                                {successMessage && <p className="text-green-600 text-center">{successMessage}</p>}

                                <div className="flex justify-center items-center gap-4">
                                <button
                                    type="submit"
                                    className="hover:bg-[#504335] px-6 py-2 rounded-lg shadow-md bg-[#5e4c3a] text-[#f8f4e3]"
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
