import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

const ViewAuction = () => {
    const { id } = useParams();
    const [auction, setAuction] = useState(null);
    const [bids, setBids] = useState([]);
    const [newBid, setNewBid] = useState("");

    useEffect(() => {
        fetch(`http://localhost/vintage-auction/auction-backend/getAuction.php?id=${id}`)
            .then((response) => response.json())
            .then((data) => {
                if (data.status === "success") {
                    setAuction(data.auction);
                    setBids(data.bids);
                }
            })
            .catch((error) => console.error("Error fetching auction:", error));
    }, [id]);

    const handlePlaceBid = async (e) => {
        e.preventDefault();

        if (!newBid || isNaN(newBid) || parseFloat(newBid) <= auction.current_bid) {
            alert("Enter a valid higher bid amount.");
            return;
        }

        const response = await fetch("http://localhost/vintage-auction/auction-backend/placeBid.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ auction_id: id, bid_amount: parseFloat(newBid) }),
        });

        const data = await response.json();
        if (data.status === "success") {
            alert("Bid placed successfully!");
            setBids([...bids, { amount: newBid, time: new Date().toLocaleString() }]);
            setNewBid("");
        } else {
            alert("Bid failed: " + data.message);
        }
    };

    if (!auction) {
        return <p className="text-center text-gray-600">Loading auction details...</p>;
    }

    return (
        <div className="container mx-auto py-12 px-6">
            <h1 className="text-3xl font-bold text-[#8c6e4f] mb-4">{auction.title}</h1>

            {/* Auction Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <img src={`http://localhost/vintage-auction/auction-backend/${auction.image}`} alt={auction.title} className="rounded-lg shadow-lg" />
                <div>
                    <p className="text-gray-700">{auction.description}</p>
                    <p className="text-xl font-bold mt-4">Starting Bid: {auction.starting_bid}ETB</p>
                    <p className="text-lg text-red-500">Current Bid: {auction.current_bid}ETB</p>
                    <p className="text-sm text-gray-500">Auction ends on: {new Date(auction.end_time).toLocaleString()}</p>
                </div>
            </div>

            {/* Bid History */}
            <div className="mt-8">
                <h2 className="text-2xl font-bold text-[#8c6e4f]">Bid History</h2>
                <ul className="mt-4">
                    {bids.length > 0 ? (
                        bids.map((bid, index) => (
                            <li key={index} className="border-b py-2">
                                ${bid.amount} - {bid.time}
                            </li>
                        ))
                    ) : (
                        <p className="text-gray-600">No bids placed yet.</p>
                    )}
                </ul>
            </div>

            {/* Place a Bid */}
            <div className="mt-8">
                <h2 className="text-2xl font-bold text-[#8c6e4f]">Place a Bid</h2>
                <form onSubmit={handlePlaceBid} className="mt-4 flex gap-4">
                    <input
                        type="number"
                        className="border px-4 py-2 rounded"
                        placeholder="Enter your bid"
                        value={newBid}
                        onChange={(e) => setNewBid(e.target.value)}
                    />
                    <button type="submit" className="bg-[#8c6e4f] text-white px-4 py-2 rounded">Place Bid</button>
                </form>
            </div>
        </div>
    );
};

export default ViewAuction;
