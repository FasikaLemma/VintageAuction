import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Banner from "../components/Banner";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { AuthContext } from "../context/AuthContext";

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const [selectedBids, setSelectedBids] = useState([]);
    const [expandedItem, setExpandedItem] = useState(null);
    const [auctions, setAuctions] = useState([]);
    const [wonAuctions, setWonAuctions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [setError] = useState(null);
    const [authError, setAuthError] = useState(false);
    const accessToken=localStorage.getItem("accessToken");
    const [searchTerm, setSearchTerm] = useState("");
    const [maxPrice, setMaxPrice] = useState("");

    const filteredAuctions = auctions.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPrice = maxPrice === "" || parseFloat(item.startingPrice) <= parseFloat(maxPrice);
    return matchesSearch && matchesPrice;
});

    const navigate = useNavigate();

    const handlePlaceBid = (itemId) => {
        if (!user) {
            setAuthError(true);
            return;
        }
        navigate(`/place-bid?item=${itemId}`, { state: { items: auctions } });
    };

    const closeModal = () => {
        setAuthError(false);
    };

    const handleSelectBid = (bidId) => {
        setSelectedBids((prev) =>
            prev.includes(bidId) ? prev.filter((id) => id !== bidId) : [...prev, bidId]
        );
    };

    const totalAmount = wonAuctions
  .filter(auction => selectedBids.includes(auction.auctionId))
  .reduce((sum, auction) => sum + parseFloat(auction.winningBid), 0);
    
    const handleBulkPayment = async () => {
  if (selectedBids.length === 0) return;

  if (!accessToken) {
    alert("You must be logged in to make a payment.");
    return;
  }

  console.log("Sending bids:", selectedBids);

  try {
    const response = await fetch("http://localhost:8081/api/payment/initialize", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        userId: user.id,
        auctionIds: selectedBids,
        amount: totalAmount.toFixed(2),
        email: user.email,


      }),
    });

    const data = await response.json();

    if (data.status === "success") {
      window.location.href = data.checkout_url;
    } else {
      alert("Payment initialization failed: " + data.message);
    }
  } catch (error) {
    console.error("Error initializing payment:", error);
    alert("Something went wrong. Please try again.");
  }
};

    
    const toggleDetails = (itemId) => {
        setExpandedItem(expandedItem === itemId ? null : itemId);
    };

    useEffect(() => {
        const fetchAuctions = async () => {
    try {
        const response = await fetch("http://localhost:8081/api/auctions", {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                
            },
            
        });

        const result = await response.json();

        if (!response.ok || result.status !== "success" || !Array.isArray(result.data)) {
            throw new Error(result.message || "Invalid data format received.");
        }
            console.log("Auctions data:", result.data);

        setAuctions(result.data);
    } catch (error) {
        console.error("Error fetching auctions:", error);
        setError(error.message || "Unknown error occurred while fetching auctions.");
    } finally {
        setLoading(false);
    }
};

       const fetchWonAuctions = async () => {
            if (!user || !accessToken) return;

            try {
                const response = await fetch(
                    `http://localhost:8081/api/auctions/won`,
                    {
                        method: "GET",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${accessToken}`,
                        },
                    }
                );

                const result = await response.json();
                console.log("Fetched Won Auctions:", result);

                if (!response.ok || result.status !== "success" || !Array.isArray(result.data)) {
                    throw new Error(result.message || "Invalid data format received.");
                }
const unpaidAuctions = result.data.filter(
  (auction) => auction.paymentStatus === "PENDING" || auction.paymentStatus === null
);


                setWonAuctions(unpaidAuctions);
                setSelectedBids([]);

                console.log("Unpaid Auctions:", unpaidAuctions);
            } catch (error) {
                console.error("Error fetching won auctions:", error);
                setError(error.message);
            }
        };

        fetchAuctions();
        fetchWonAuctions();
    }, [user, accessToken]);

    return (
        <div className="min-h-screen flex flex-col bg-white">
            <Header />
            <Banner />

            <main className="flex-grow container mx-auto py-12 px-6">

{user && wonAuctions.length > 0 && (
  <div className="space-y-6">
    <h2 className="text-2xl font-semibold text-[#3b3024]">Your Won Auctions</h2>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {wonAuctions.map((auction) => (
        <div 
          key={`won-${auction.auctionId}`} 
          className="border p-6 shadow-lg rounded-lg bg-[#503e35] flex justify-between items-center"
        >
          <div>
            <h3 className="text-xl font-bold text-white">{auction.title}</h3>
            <p className="text-white">Winning Bid: {auction.winningBid} ETB</p>
            <p className="text-yellow-400 text-sm">
              Payment: {auction.paymentStatus ?? "PENDING"}
            </p>
          </div>
          <input
            type="checkbox"
            className="w-5 h-5 cursor-pointer"
            checked={selectedBids.includes(auction.auctionId)}
            onChange={() => handleSelectBid(auction.auctionId)}
          />
        </div>
      ))}
    </div>

    {selectedBids.length > 0 && (
      <div className="text-center mt-6">
        <p className="text-lg font-semibold text-[#3b3024] mb-2">
          Total Amount: {totalAmount.toFixed(2)} ETB
        </p>
        <button
          onClick={handleBulkPayment}
          className="bg-green-600 text-white px-6 py-3 rounded-full hover:bg-green-800 font-bold transition-transform duration-200 transform hover:scale-105"
        >
          Pay for Selected Items
        </button>
      </div>
    )}
  </div>
)}

                {!loading && auctions.length > 0 && (
                    <section className="py-12 text-center">
                        <h2 className="text-2xl font-semibold text-[#8c6e4f] mb-8">Available Auctions</h2>
                        <div className="flex flex-col md:flex-row items-center justify-center gap-4 mb-6">
                                <input
                                    type="text"
                                    placeholder="Search..."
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
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-8">
                             
                        {filteredAuctions.map((item, index) => (
                            <div key={item.id || `auction-${index}`} className="bg-white shadow-lg rounded-lg overflow-hidden border border-gray-200 hover:scale-105 transition-transform duration-300">
                                    <img   src={`http://localhost:8081${item.image}`}
                                    alt={item.title} className="w-full h-48 object-cover" />
                                    <div className="p-6">
                                        <h3 className="text-lg font-bold text-[#8c6e4f] mb-2">{item.title}</h3>
                                        <p className="text-gray-700">{item.description}</p>
                                        <div className="mt-4 text-[#8c6e4f] font-bold">Starting Bid: {item.startingPrice} ETB</div>
                                        <p className="text-sm text-gray-500">Ends at: {new Date(item.endTime).toLocaleString()}</p>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); handlePlaceBid(item.id); }}
                                            className="mt-4 bg-[#8c6e4f] text-white px-4 py-2 rounded hover:bg-[#5e4c3a] hover:scale-105 transition-transform duration-300"
                                        >
                                            Place Bid
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </main>
            <Footer />

            {authError && (
                <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="bg-white p-6 rounded-lg shadow-lg text-center max-w-sm">
                        <h2 className="text-xl font-semibold text-red-600 mb-4">Access Denied</h2>
                        <p className="text-gray-700 mb-4">You must be logged in to place a bid.</p>
                        <button
                            onClick={closeModal}
                            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-800"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
