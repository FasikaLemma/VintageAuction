import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import Footer from "/src/components/Footer.jsx";
import Header from "/src/components/Header.jsx";

const PlaceBid = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const itemId = parseInt(searchParams.get("item"), 10);

  const [bidAmount, setBidAmount] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [highestBid, setHighestBid] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const location = useLocation();
  const items = location.state?.items || [];

  const item = items.find((i) => i.id === itemId);

  useEffect(() => {
    if (!item) {
      navigate("/");
      return;
    }
    fetchHighestBid(item.id);
    fetchAuctionTime(item.id);
  }, [item, navigate]);

  const fetchHighestBid = async (auctionId) => {
    setHighestBid(Number(item.starting_price));
  };

  const fetchAuctionTime = async (auctionId) => {
    setTimeLeft(3600); // Set dummy time
  };

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prevTime) => Math.max(0, prevTime - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours}h ${minutes}m ${secs < 10 ? "0" : ""}${secs}s`;
  };

  const handleBidSubmit = async () => {
    const bidValue = Number(bidAmount);
    if (!bidValue || bidValue <= highestBid) {
      setError(`Your bid must be higher than ${highestBid}ETB.`);
      return;
    }

    const newBid = {
      title: item.title,
      auctionId: item.id,
      amount: bidValue,
      bidTime: new Date().toISOString(),
      end_time: item.end_time,
    };

    // Save bid to localStorage
    const bids = JSON.parse(localStorage.getItem("bids")) || [];
    localStorage.setItem("bids", JSON.stringify([...bids, newBid]));

    setHighestBid(bidValue);
    setSuccessMessage(`Bid of ${bidValue}ETB placed successfully for "${item.title}"!`);
    setError("");
    setBidAmount("");

    setTimeout(() => setSuccessMessage(""), 5000);
  };

  if (!item) return null;

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-b from-[#e7dcd7] to-[#b09167] ">
      <Header />
      <div className="container mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold text-center text-[#3b3024] mb-6">Place Your Bid</h1>
        <div className="max-w-lg mx-auto bg-white p-8 rounded-lg shadow-lg">
          <img
            src={item.image}
            alt={item.title}
            className="w-full h-64 object-cover mb-4 rounded"
          />
          <h2 className="text-2xl font-semibold text-[#8c6e4f]">{item.title}</h2>
          <p className="text-gray-700">{item.description}</p>

          <p className="mt-2 text-lg font-bold text-[#8c6e4f]">Starting Bid: {item.starting_price}ETB</p>
          <p className="mt-2 text-lg font-bold text-green-600">Current Highest Bid: {highestBid}ETB</p>
          <p className="mt-2 text-lg font-bold text-red-500">Time Left: {timeLeft !== null ? formatTime(timeLeft) : "Loading..."}</p>

          <input
            type="number"
            className="w-full p-3 mt-4 border rounded-lg"
            placeholder="Enter your bid"
            value={bidAmount}
            onChange={(e) => setBidAmount(e.target.value)}
            min={highestBid + 1}
          />

          {successMessage && (
            <p className="mt-2 text-green-600 font-bold bg-green-100 p-2 rounded">{successMessage}</p>
          )}

          {error && <p className="text-red-500 mt-2">{error}</p>}

          <button
            onClick={handleBidSubmit}
            className="w-full bg-[#71584c] text-white px-6 py-3 rounded-full hover:bg-[#51372b] mt-4 font-bold hover:scale-105 transition-transform duration-300"
            disabled={timeLeft <= 0}
          >
            Place your Bid
          </button>

          {timeLeft <= 0 && <p className="text-red-500 text-center mt-4">Auction Ended</p>}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default PlaceBid;
