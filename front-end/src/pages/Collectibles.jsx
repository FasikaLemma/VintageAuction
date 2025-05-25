import React, { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Banner from "../components/Banner";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { AuthContext } from "../context/AuthContext";


export const Collectibles = () => {
    const { user } = useContext(AuthContext);
    const [artifacts, setArtifacts] = useState([]);
    const [authError, setAuthError] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const getCategoryFromPath = () => {
        const path = location.pathname.replace("/", "");
        return path.charAt(0).toUpperCase() + path.slice(1);
    };

    useEffect(() => {
            const dummyArtifacts = [
                {
                    id: 1,
                    title: "Vintage Clock",
                    description: "A rare antique clock from 1920s.",
                    starting_price: "1500",
                    end_time: "2025-04-30T23:59:59",
                    image: "/images/auctions/Collection.jpg"
                },
                {
                    id: 2,
                    title: "Old Radio",
                    description: "Classic 1960s radio still in working condition.",
                    starting_price: "800",
                    end_time: "2025-05-01T23:59:59",
                    image: "/images/auctions/Clothe.jpg"
                },
                {
                    id: 3,
                    title: "Vintage Clothing",
                    description: "Traditional attire from early 1900s.",
                    starting_price: "1200",
                    end_time: "2025-05-03T23:59:59",
                    image: "/images/auctions/vintageCloth.jpg"
                }
            ];
            setArtifacts(dummyArtifacts);
        }, [location.pathname]);

    
    const handlePlaceBid = (itemId) => {
        if (!user) {
            setAuthError(true);
            return;
        }
        navigate(`/place-bid?item=${itemId}`, { state: { items: artifacts } });
    };

    return (
        <div className="min-h-screen flex flex-col bg-white">
            <Header />
            <Banner />

            {/* Main Content Area */}
            <main className="flex-grow">
                <section className="py-12 text-center">
                    <h2 className="text-2xl font-semibold text-[#8c6e4f] mb-8">{getCategoryFromPath()} Auctions</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-4">
                        {artifacts.length > 0 ? (
                            artifacts.map((artifact) => (
                                <div 
                                    key={artifact?.id || Math.random()} 
                                    className="bg-white shadow-lg rounded-lg overflow-hidden border border-gray-200"
                                >
                                    {artifact.image ? (
                                        <img src={`${artifact.image}`} alt={artifact.title} className="w-full h-64 object-cover" />
                                    ) : (
                                        <p className="text-gray-500">No Image Available</p>
                                    )}
                                    <div className="text-center mt-4 p-4">
                                        <h2 className="text-xl font-semibold">{artifact.title || "Unknown Title"}</h2>
                                        <p className="text-gray-700 mt-2">{artifact.description || "No Description Available"}</p>
                                        <p className="text-lg font-bold mt-3">
                                            Price: {artifact.starting_price ? artifact.starting_price : "N/A"}ETB
                                        </p>
                                        <p className="text-sm text-gray-600">
                                            Ends: {artifact.end_time ? new Date(artifact.end_time).toLocaleString() : "Unknown"}
                                        </p>
                                        <button
                                            onClick={() => handlePlaceBid(artifact.id)}
                                            className="mt-4 mb-4 bg-[#8c6e4f] text-white px-4 py-2 rounded hover:bg-[#5e4c3a]"
                                        >
                                            Place Bid
                                        </button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-center text-gray-600">No auctions found in {getCategoryFromPath()}.</p>
                        )}
                    </div>
                </section>
            </main>

            {/* Authentication Error Modal */}
            {authError && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                    <div className="bg-white p-6 rounded-lg shadow-lg text-center">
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

export default Collectibles;
