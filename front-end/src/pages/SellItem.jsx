import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminHeader from "../components/AdminHeader";
import Footer from "../components/Footer";
const SellItem = () => {
    const navigate = useNavigate();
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
    const accessToken=localStorage.getItem("accessToken");
 const [categories, setCategories] = useState([]);
const [fieldErrors, setFieldErrors] = useState({});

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


const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
        ...prev,
        [name]: name === "categoryId" ? parseInt(value) : value,
    }));
};

    const handleFileChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            setFormData((prevData) => ({ ...prevData, image: file }));
        }
    };

    const handleSubmit = async (e) => {
    e.preventDefault();

   setErrorMessage("");
setFieldErrors({});
const errors = {};

const currentTime = new Date();
const selectedEndTime = new Date(formData.endTime);

if (!formData.title) errors.title = "Title is required.";
if (!formData.description) errors.description = "Description is required.";
if (!formData.categoryId) errors.categoryId = "Please select a category.";
if (!formData.startingPrice) {
    errors.startingPrice = "Starting price is required.";
} else if (parseFloat(formData.startingPrice) < 100) {
    errors.startingPrice = "Starting price must be at least 100 ETB.";
}

if (!formData.endTime) {
    errors.endTime = "End time is required.";
} else if (selectedEndTime <= currentTime) {
    errors.endTime = "End time must be in the future.";
}

if (!formData.image) errors.image = "Image is required.";

if (Object.keys(errors).length > 0) {
    setFieldErrors(errors);
    return;
}

    const multipartData = new FormData();
    multipartData.append("title", formData.title);
    multipartData.append("description", formData.description);
    multipartData.append("startingPrice", formData.startingPrice);
    multipartData.append("endTime", formData.endTime);
    multipartData.append("categoryId", formData.categoryId);
    multipartData.append("image", formData.image);

    try {
        const response = await fetch("http://localhost:8081/api/auctions", {
            method: "POST",
            body: multipartData,
            headers: {
                    "Authorization": `Bearer ${accessToken}`,
                },
        });

        if (!response.ok) {
            throw new Error("Failed to create auction");
        }

        const result = await response.json();
        setSuccessMessage("Auction created successfully!");
        setTimeout(() => navigate("/admin"), 2000);
    } catch (error) {
        console.error("Error creating auction:", error);
        setErrorMessage("Error submitting auction. Please try again.");
    }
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
                        {fieldErrors.title && <p className="text-red-500 text-sm mt-1">{fieldErrors.title}</p>}


                        <label className="block font-semibold text-[#3b3024]">Category:</label>
<select
    name="categoryId"
    value={formData.categoryId}
    onChange={handleChange} 
    className="w-full p-2 mb-4 border rounded"
    required
>
    <option value="">Select Category</option>
    {categories.map((category) => (
        <option key={category.id} value={category.id}>
            {category.name}
        </option>
    ))}
</select>
{fieldErrors.categoryId && <p className="text-red-500 text-sm mt-1">{fieldErrors.categoryId}</p>}




                        <label className="block font-semibold text-[#3b3024]">Description:</label>
                        <textarea 
                            name="description" 
                            value={formData.description} 
                            onChange={handleChange} 
                            required 
                            className="w-full p-2 mb-4 border rounded"
                        />
                        {fieldErrors.description && <p className="text-red-500 text-sm mt-1">{fieldErrors.description}</p>}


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

                        {fieldErrors.image && <p className="text-red-500 text-sm mt-1">{fieldErrors.image}</p>}


                        <label className="block font-semibold text-[#3b3024]">Starting Price in ETB:</label>
                        <input 
                            type="number" 
                            name="startingPrice" 
                            value={formData.startingPrice} 
                            onChange={handleChange} 
                            required 
                            className="w-full p-2 mb-4 border rounded"
                        />
                    {fieldErrors.startingPrice && <p className="text-red-500 text-sm mt-1">{fieldErrors.startingPrice}</p>}

                        <label className="block font-semibold text-[#3b3024]">End Time:</label>
                        <input 
                            type="datetime-local" 
                            name="endTime" 
                            value={formData.endTime} 
                            onChange={handleChange} 
                            required 
                            className="w-full p-2 mb-4 border rounded"
                        />
                        {fieldErrors.endTime && <p className="text-red-500 text-sm mt-1">{fieldErrors.endTime}</p>}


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
