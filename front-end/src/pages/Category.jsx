import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Banner from "../components/Banner";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { AuthContext } from "../context/AuthContext";

const Category = () => {
    const { user } = useContext(AuthContext);
    const { categoryId } = useParams();
    const navigate = useNavigate();
    const [auctions, setAuctions] = useState([]);
    const [authError, setAuthError] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [maxPrice, setMaxPrice] = useState("");
    const [categoryName, setCategoryName] = useState("");


    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;

    const fetchAuctionsByCategory = async () => {
        try {
            const res = await fetch(`http://localhost:8081/api/auctions/category/${categoryId}`);
            if (!res.ok) throw new Error("Failed to fetch auctions");
            const response = await res.json();
            setAuctions(response.data || []);
        } catch (err) {
            console.error("Error fetching auctions:", err);
            setAuctions([]);
        }
    };

    const fetchCategoryName = async () => {
        try {
            const res = await fetch(`http://localhost:8081/api/categories`);
            if (!res.ok) throw new Error("Failed to fetch categories");
            const data = await res.json();

            const category = data.find(cat => cat.id === parseInt(categoryId));
            if (category) {
                setCategoryName(category.name);
            } else {
                setCategoryName("Unknown Category");
            }
        } catch (err) {
            console.error("Error fetching category name:", err);
            setCategoryName("Unknown Category");
        }
    };

    useEffect(() => {
        if (categoryId) {
            fetchAuctionsByCategory();
            fetchCategoryName();
        }
    }, [categoryId]);

    const handlePlaceBid = (itemId) => {
        if (!user) {
            setAuthError(true);
            return;
        }
        navigate(`/place-bid?item=${itemId}`, { state: { items: auctions } });
    };

    const filteredAuctions = auctions.filter((item) => {
        const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesPrice = maxPrice === "" || parseFloat(item.startingPrice) <= parseFloat(maxPrice);
        return matchesSearch && matchesPrice;
    });

    // Pagination logic
    const totalPages = Math.ceil(filteredAuctions.length / itemsPerPage);
    const paginatedAuctions = filteredAuctions.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const goToNextPage = () => {
        if (currentPage < totalPages) setCurrentPage(prev => prev + 1);
    };

    const goToPrevPage = () => {
        if (currentPage > 1) setCurrentPage(prev => prev - 1);
    };

    return (
        <div className="min-h-screen flex flex-col bg-white">
            <Header />
            <Banner />

            <main className="flex-grow py-12 px-4 text-center">
                <h2 className="text-2xl font-semibold text-[#8c6e4f] mb-8">
                    {categoryName ? `${categoryName} Auctions` : "Auctions"}
                </h2>

                {/* Search and Filter Inputs */}
                <div className="flex flex-col md:flex-row items-center justify-center gap-4 mb-8">
                    <input
                        type="text"
                        placeholder="Search by title..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="border border-gray-300 rounded px-4 py-2 w-64"
                    />
                    <input
                        type="number"
                        placeholder="Max Price (ETB)"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        className="border border-gray-300 rounded px-4 py-2 w-64"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {paginatedAuctions.length > 0 ? (
                        paginatedAuctions.map((item) => (
                            <div key={item.id} className="bg-white shadow-lg rounded-lg overflow-hidden border border-gray-200">
                                {item.image ? (
                                    <img
                                        src={`http://localhost:8081${item.image}`}
                                        alt={item.title}
                                        className="w-full h-72 object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-64 flex items-center justify-center bg-gray-100 text-gray-500">
                                        No Image Available
                                    </div>
                                )}
                                <div className="p-4">
                                    <h3 className="text-xl font-semibold text-[#8c6e4f]">{item.title}</h3>
                                    <p className="text-gray-700 mt-2">{item.description}</p>
                                    <p className="text-lg font-bold mt-3">Price: {item.startingPrice} ETB</p>
                                    <p className="text-sm text-gray-600">Ends: {new Date(item.endTime).toLocaleString()}</p>
                                    <button
                                        onClick={() => handlePlaceBid(item.id)}
                                        className="mt-4 bg-[#8c6e4f] text-white px-4 py-2 rounded hover:bg-[#5e4c3a]"
                                    >
                                        Place Bid
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-gray-600 col-span-full">No auctions found for this category.</p>
                    )}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <div className="flex justify-center mt-10 space-x-4">
                        <button
                            onClick={goToPrevPage}
                            disabled={currentPage === 1}
                            className={`px-4 py-2 rounded ${currentPage === 1 ? "bg-gray-300 cursor-not-allowed" : "bg-[#8c6e4f] text-white hover:bg-[#5e4c3a]"}`}
                        >
                            Previous
                        </button>
                        <span className="text-[#8c6e4f] font-semibold self-center">
                            Page {currentPage} of {totalPages}
                        </span>
                        <button
                            onClick={goToNextPage}
                            disabled={currentPage === totalPages}
                            className={`px-4 py-2 rounded ${currentPage === totalPages ? "bg-gray-300 cursor-not-allowed" : "bg-[#8c6e4f] text-white hover:bg-[#5e4c3a]"}`}
                        >
                            Next
                        </button>
                    </div>
                )}
            </main>

            {/* Auth Modal */}
            {authError && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg text-center shadow-lg">
                        <h2 className="text-xl font-semibold text-red-600">Authentication Required</h2>
                        <p className="text-gray-700 mt-2">You must be logged in to place a bid.</p>
                        <button
                            className="mt-4 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-700"
                            onClick={() => setAuthError(false)}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            <Footer />
        </div>
    );
};

export default Category;
