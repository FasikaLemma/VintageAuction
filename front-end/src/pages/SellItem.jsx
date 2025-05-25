import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminHeader from "../components/AdminHeader";
import Footer from "../components/Footer";
import auctions from "../data/auctions";

const SellItem = () => {
    const navigate = useNavigate();
    const [auctionsState, setAuctions] = useState(auctions);
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        image: null,
        startingPrice: "",
        endTime: "",
        categoryName: "",
    });

    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const categories = [
        { value: "Artifacts", label: "Artifacts" },
        { value: "Collectibles", label: "Collectibles" },
        { value: "Jewelry", label: "Jewelry" },
        { value: "Furniture", label: "Furniture" },
        { value: "Vintage-Clothing", label: "Vintage-Clothing" },
        { value: "Paintings", label: "Paintings" },
    ];

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setFormData((prevData) => ({ ...prevData, image: file }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!formData.title || !formData.description || !formData.startingPrice || !formData.endTime || !formData.categoryName || !formData.image) {
            setErrorMessage("Please fill in all fields.");
            return;
        }

        const newAuction = {
            id: auctionsState.length + 1,
            title: formData.title,
            description: formData.description,
            image: URL.createObjectURL(formData.image),
            starting_price: parseFloat(formData.startingPrice),
            end_time: new Date(formData.endTime).toISOString(),
            seller_id: 2,
            created_at: new Date().toISOString(),
        };

        setAuctions([...auctionsState, newAuction]); // Add the new auction to the state
        setSuccessMessage("Auction created successfully!");

        setTimeout(() => {
            navigate("/admin"); // Redirect to admin after 2 seconds
        }, 2000);
    };

    return (
        <div className="min-h-screen flex flex-col">
            <AdminHeader />

            <section className="flex-grow flex flex-col items-center bg-[#f9f5f0] py-12">
                <div className="w-full max-w-3xl bg-white p-8 rounded-lg shadow-lg">
                    <h1 className="text-3xl font-bold text-[#3b3024] mb-6 text-center">Sell an Item</h1>

                    <form onSubmit={handleSubmit} className="w-full">
                        <label className="block font-semibold text-[#3b3024]">Item Title:</label>
                        <input 
                            type="text" 
                            name="title" 
                            value={formData.title} 
                            onChange={handleChange} 
                            required 
                            className="w-full p-2 mb-4 border rounded"
                        />

                        <label className="block font-semibold text-[#3b3024]">Category:</label>
                        <select 
                            name="categoryName" 
                            value={formData.categoryName} 
                            onChange={handleChange} 
                            required 
                            className="w-full p-2 mb-4 border rounded"
                        >
                            <option value="">Select a Category</option>
                            {categories.map((category) => (
                                <option key={category.value} value={category.value}>
                                    {category.label}
                                </option>
                            ))}
                        </select>

                        <label className="block font-semibold text-[#3b3024]">Description:</label>
                        <textarea 
                            name="description" 
                            value={formData.description} 
                            onChange={handleChange} 
                            required 
                            className="w-full p-2 mb-4 border rounded"
                        />

                        <label className="block font-semibold text-[#3b3024] mt-2">Upload Image:</label>
                        <input 
                            type="file" 
                            accept="image/*" 
                            onChange={handleFileChange} 
                            className="w-full p-2 mb-4 border rounded"
                        />

                        {formData.image && (
                            <img src={URL.createObjectURL(formData.image)} alt="Preview" className="w-32 h-32 mt-2 rounded" />
                        )}

                        <label className="block font-semibold text-[#3b3024]">Starting Price in ETB:</label>
                        <input 
                            type="number" 
                            name="startingPrice" 
                            value={formData.startingPrice} 
                            onChange={handleChange} 
                            required 
                            className="w-full p-2 mb-4 border rounded"
                        />

                        <label className="block font-semibold text-[#3b3024]">End Time:</label>
                        <input 
                            type="datetime-local" 
                            name="endTime" 
                            value={formData.endTime} 
                            onChange={handleChange} 
                            required 
                            className="w-full p-2 mb-4 border rounded"
                        />

                        <button 
                            type="submit" 
                            className="w-full hover:bg-[#816a51] text-white p-2 rounded bg-[#5e4c3a]"
                        >
                            Create Auction
                        </button>
                    </form>

                    {successMessage && <p className="mt-4 text-green-600 font-semibold text-center">{successMessage}</p>}
                    {errorMessage && <p className="mt-4 text-red-600 font-semibold text-center">{errorMessage}</p>}
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default SellItem;
