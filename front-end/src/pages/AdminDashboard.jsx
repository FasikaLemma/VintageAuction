import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminHeader from "../components/AdminHeader";
import Footer from "../components/Footer";

const Auctions = () => {
    const [auctionList, setAuctionList] = useState([]);
    const [categories, setCategories] = useState([]);
    const [category, setCategory] = useState("All");
    const [maxPrice, setMaxPrice] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedAuction, setSelectedAuction] = useState(null);
    const [error, setError] = useState(null);
    const accessToken = localStorage.getItem("accessToken");

    // Fetch all auctions
    const fetchAuctions = async () => {
        try {
            const response = await fetch("http://localhost:8081/api/auctions/all", {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${accessToken}`,
                },
            });

            const result = await response.json();
            if (!response.ok || result.status !== "success" || !Array.isArray(result.data)) {
                throw new Error(result.message || "Invalid data format received.");
            }

            setAuctionList(result.data);
        } catch (error) {
            console.error("Error fetching auctions:", error);
            setError(error.message || "Unknown error occurred while fetching auctions.");
        } finally {
            setLoading(false);
        }
    };

    // Fetch all categories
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
        fetchAuctions();
    }, []);

    // Delete auction
    const confirmDelete = (auction) => {
        setSelectedAuction(auction);
        setShowModal(true);
    };

    const handleDelete = async () => {
        if (!selectedAuction) return;

        try {
            const response = await fetch(
                `http://localhost:8081/api/auctions/${selectedAuction.id}`,
                {
                    method: "DELETE",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${accessToken}`,
                    },
                }
            );

            const data = await response.json();

            if (data.status === "success") {
                await fetchAuctions();
            } else {
                console.error("Failed to delete auction:", data.message);
            }
        } catch (error) {
            console.error("Error deleting auction:", error);
        } finally {
            setShowModal(false);
            setSelectedAuction(null);
        }
    };

    // Filter auctions
const filteredAuctions = auctionList.filter((auction) => {
    const categoryMatch =
        category === "All" ||
        auction.categoryName.toLowerCase() === category.toLowerCase();

    const priceMatch =
        maxPrice === "" || auction.startingPrice <= Number(maxPrice);

    const searchMatch =
        searchTerm === "" ||
        auction.title?.toLowerCase().includes(searchTerm.toLowerCase());

    return categoryMatch && priceMatch && searchMatch;
});

    return (
        <div className="flex flex-col min-h-screen bg-white">
            <AdminHeader />
            <main className="flex-grow">
                <div className="container mx-auto py-12 px-6">
                    <h1 className="text-3xl font-bold text-center text-[#8c6e4f] mb-8">
                        Manage Auctions
                    </h1>

                    {/* Filter Section */}
                    <div className="mb-8 flex flex-wrap justify-center gap-4">
                        <input
                            type="text"
                            placeholder="Search..."
                            className="border px-4 py-2 rounded shadow-lg"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="border px-4 py-2 rounded shadow-lg"
                        >
                            <option value="All">All Categories</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.name}>
                                    {cat.name}
                                </option>
                            ))}
                        </select>
                        <input
                            type="number"
                            placeholder="Max Price"
                            className="border px-4 py-2 rounded shadow-lg"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(e.target.value)}
                            min="0"
                        />
                    </div>

                    {error && <p className="text-red-500 text-center">{error}</p>}
                    {loading ? (
                        <p className="text-center text-gray-600">Loading auctions...</p>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-6">
                            {filteredAuctions.length > 0 ? (
                                filteredAuctions.map((auction) => {
                                    const isAuctionEnded =
                                        new Date(auction.endTime) < new Date();
                                    const auctionStatus = isAuctionEnded ? "Ended" : "Active";

                                    return (
                                        <div
                                            key={auction.id}
                                            className="bg-white shadow-lg rounded-lg overflow-hidden border border-gray-200 hover:scale-105 transition-transform duration-300"
                                        >
                                            <img
                                                src={`http://localhost:8081${auction.image}`}
                                                alt={auction.title}
                                                className="w-full h-48 object-cover"
                                            />
                                            <div className="p-6 text-center">
                                                <h3 className="text-lg font-bold text-[#8c6e4f] mb-2">
                                                    {auction.title}
                                                </h3>
                                                 <p className="text-[#69513a] text-sm font-bold">
                                                    {auction.categoryName}
                                                </p>
                                                <p className="text-gray-700">{auction.category}</p>
                                                <p className="text-gray-600 mt-2 text-sm italic">
                                                    {auction.description?.substring(0, 100)}...
                                                </p>
                                                <p className="text-[#8c6e4f] text-lg font-bold">
                                                    {auction.startingPrice} ETB
                                                </p>
                                                <p className="text-sm text-gray-500">
                                                    Ends: {new Date(auction.endTime).toLocaleString()}
                                                </p>
                                                <p
                                                    className={`text-lg font-semibold ${auctionStatus === "Active"
                                                        ? "text-green-600"
                                                        : "text-red-600"
                                                        }`}
                                                >
                                                    Status: {auctionStatus}
                                                </p>
                                                <div className="flex justify-center gap-3 mt-4">
                                                    <Link
                                                        to={`/update-auction/${auction.id}`}
                                                        className="bg-[#8c6e4f] text-white px-4 py-2 rounded hover:bg-[#5e4c3a]"
                                                    >
                                                        Update
                                                    </Link>
                                                    <button
                                                        onClick={() => confirmDelete(auction)}
                                                        className="bg-[#a67c52] text-white px-4 py-2 rounded hover:bg-[#b69a6b]"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <p className="text-center text-gray-600">No auctions found.</p>
                            )}
                        </div>
                    )}
                </div>
            </main>
            <Footer />

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
                    <div className="bg-white p-6 rounded shadow-lg">
                        <h2 className="text-lg font-bold text-[#8c6e4f]">Confirm Delete</h2>
                        <p>Are you sure you want to delete "{selectedAuction?.title}"?</p>
                        <div className="mt-4 flex justify-end gap-3">
                            <button
                                onClick={() => setShowModal(false)}
                                className="bg-gray-400 text-white px-4 py-2 rounded"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleDelete}
                                className="bg-red-600 text-white px-4 py-2 rounded"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Auctions;
