import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Banner from "../components/Banner";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { AuthContext } from "../context/AuthContext";
import localAuctions from "../data/auctions";
import localWonAuctions from "../data/wonAuctions";

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [selectedBids, setSelectedBids] = useState([]);
  const [expandedItem, setExpandedItem] = useState(null);
  const [auctions, setAuctions] = useState([]);
  const [wonAuctions, setWonAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(false);

  const navigate = useNavigate();

  const handlePlaceBid = (itemId) => {
    if (!user) {
      setAuthError(true);
      return;
    }
    navigate(`/place-bid?item=${itemId}`, { state: { items: auctions } });
  };

  const closeModal = () => setAuthError(false);

  const handleSelectBid = (bidId) => {
    setSelectedBids((prev) =>
      prev.includes(bidId)
        ? prev.filter((id) => id !== bidId)
        : [...prev, bidId]
    );
  };

  const totalAmount = wonAuctions
    .filter((auction) => selectedBids.includes(auction.auction_id))
    .reduce((sum, auction) => sum + parseFloat(auction.winning_bid), 0);

    const handleBulkPayment = () => {
      if (selectedBids.length === 0) return;
    
      const selectedAuctionDetails = wonAuctions.filter((auction) =>
        selectedBids.includes(auction.auction_id)
      );
    
      navigate("/checkout", {
        state: {
          bids: selectedAuctionDetails,
          totalAmount: totalAmount.toFixed(2),
        },
      });
    };
    
    

  const toggleDetails = (itemId) => {
    setExpandedItem(expandedItem === itemId ? null : itemId);
  };

  useEffect(() => {
    setTimeout(() => {
      setAuctions(localAuctions);
      if (user) {
        const unpaid = localWonAuctions.filter(
          (auction) => auction.payment_status === "Pending"
        );
        setWonAuctions(unpaid);
        setSelectedBids([]);
      }
      setLoading(false);
    }, 500);
  }, [user]);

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
                  key={`won-${auction.auction_id}`}
                  className="border p-6 shadow-lg rounded-lg bg-[#503e35] flex justify-between items-center"
                >
                  <div>
                    <h3 className="text-xl font-bold text-white">{auction.title}</h3>
                    <p className="text-white">Winning Bid: ${auction.winning_bid}</p>
                    <p className="text-yellow-400 text-sm">Payment: Pending</p>
                  </div>
                  <input
                    type="checkbox"
                    className="w-5 h-5 cursor-pointer"
                    checked={selectedBids.includes(auction.auction_id)}
                    onChange={() => handleSelectBid(auction.auction_id)}
                  />
                </div>
              ))}
            </div>

            {selectedBids.length > 0 && (
              <div className="text-center mt-6">
                <p className="text-lg font-semibold text-[#3b3024] mb-2">
                  Total Amount: ${totalAmount.toFixed(2)}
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
            <h2 className="text-2xl font-semibold text-[#8c6e4f] mb-8">Current Auctions</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-8">
              {auctions.map((item, index) => (
                <div
                  key={item.id || `auction-${index}`}
                  className="bg-white shadow-lg rounded-lg overflow-hidden border border-gray-200 hover:scale-105 transition-transform duration-300"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-6">
                    <h3 className="text-lg font-bold text-[#8c6e4f] mb-2">
                      {item.title}
                    </h3>
                    <p className="text-gray-700">{item.description}</p>
                    <div className="mt-4 text-[#8c6e4f] font-bold">
                      {item.starting_price} ETB
                    </div>
                    <p className="text-sm text-gray-500">
                      Ends at: {new Date(item.end_time).toLocaleString()}
                    </p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlaceBid(item.id);
                      }}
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
