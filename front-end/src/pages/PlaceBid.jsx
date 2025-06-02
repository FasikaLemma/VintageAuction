import { Client } from "@stomp/stompjs";
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import SockJS from 'sockjs-client/dist/sockjs';
import Footer from "../components/Footer";
import Header from "../components/Header";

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
const token = localStorage.getItem("accessToken");
console.log(token)
    useEffect(() => {
        if (!item) {
            navigate("/");
            return;
        }
        fetchHighestBid(item.id);
        fetchAuctionTime(item.id);
    }, [item, navigate]);

const fetchHighestBid = async (auctionId) => {
  try {
    const response = await fetch(`http://localhost:8081/api/bids/highest/${auctionId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await response.json();

    if (data.status === "success" && data.highest_bid != null) {
      setHighestBid(Number(data.highest_bid));
    } else {
      setHighestBid(Number(item.starting_price));
    }
  } catch (error) {
    console.error("Error fetching highest bid:", error);
    setHighestBid(Number(item.starting_price));
  }
};


const fetchAuctionTime = async (auctionId) => {
  try {
    const response = await fetch(`http://localhost:8081/api/auctions/${auctionId}/time`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const data = await response.json();

    if (data.status === "success") {
      const { time_left, highest_bid } = data.data;
      setTimeLeft(Number(time_left));
      
      // Set highest bid if not yet set or more recent than current
      setHighestBid((prev) => Math.max(prev ?? 0, Number(highest_bid)));
    } else {
      setTimeLeft(0);
    }
  } catch (error) {
    console.error("Error fetching auction time:", error);
    setTimeLeft(0);
  }
};



    useEffect(() => {
        if (timeLeft === null || timeLeft <= 0) return;
        const timer = setInterval(() => {
            setTimeLeft((prevTime) => Math.max(0, prevTime - 1));
        }, 1000);
        return () => clearInterval(timer);
    }, [timeLeft]);

    const formatTime = (totalSeconds) => {
  const months = Math.floor(totalSeconds / (60 * 60 * 24 * 30));
  const days = Math.floor((totalSeconds % (60 * 60 * 24 * 30)) / (60 * 60 * 24));
  const hours = Math.floor((totalSeconds % (60 * 60 * 24)) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const formatUnit = (unit) => String(unit).padStart(2, '0');

  if (months > 0) {
    return `${formatUnit(months)}M:${formatUnit(days)}d:${formatUnit(hours)}h:${formatUnit(minutes)}m:${formatUnit(seconds)}s`;
  } else if (days > 0) {
    return `${formatUnit(days)}d:${formatUnit(hours)}h:${formatUnit(minutes)}m:${formatUnit(seconds)}s`;
  } else {
    return `${formatUnit(hours)}h:${formatUnit(minutes)}m:${formatUnit(seconds)}s`;
  }
};

useEffect(() => {
  if (!token) return; // don't connect without token

  // Append token as query param
  const socket = new SockJS(`http://localhost:8081/ws-auction?token=${token}`);

  const stompClient = new Client({
    webSocketFactory: () => socket,
    reconnectDelay: 5000,
    onConnect: () => {
      console.log("Connected to WebSocket");

      stompClient.subscribe(`/topic/auction/${item.id}`, (message) => {
  const updatedBid = JSON.parse(message.body);
  console.log("Received live bid update:", updatedBid);

  setHighestBid(prev => Math.max(prev ?? 0, Number(updatedBid.amount)));
});

    },
  });

  stompClient.activate();

  return () => {
    stompClient.deactivate();
    console.log("Disconnected from WebSocket");
  };
}, [item.id, highestBid, token]);



    const handleBidSubmit = async () => {
    const bidValue = Number(bidAmount);
    if (!bidValue || bidValue <= highestBid) {
        setError(`Your bid must be higher than ${highestBid}ETB.`);
        return;
    }

    try {
        const response = await fetch("http://localhost:8081/api/bids/place", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ auctionId: item.id, userId: 1, amount: bidValue })
        });

        const data = await response.json();
        if (data.status === "success") {
            setHighestBid(bidValue);
            setSuccessMessage(`Bid of ${bidValue}ETB placed successfully for "${item.title}"!`);
            setError("");
            setBidAmount("");

            setTimeout(() => setSuccessMessage(""), 5000);
        } else {
            setError(data.message);
        }
    } catch (error) {
        setError("Failed to place bid. Try again.");
    }
};

    if (!item) return null;

    return (
        <div className="min-h-screen flex flex-col justify-between bg-gradient-to-b from-[#e7dcd7] to-[#b09167] ">
            <Header />
            <div className="container mx-auto px-6 py-12">
                <h1 className="text-3xl font-bold text-center text-[#3b3024] mb-6">Place Your Bid</h1>
                <div className="max-w-lg mx-auto bg-white p-8 rounded-lg shadow-lg">
                    <img src={`http://localhost:8081${item.image}`} alt={item.title} className="w-full h-64 object-cover mb-4 rounded" />
                    <h2 className="text-2xl font-semibold text-[#8c6e4f]">{item.title}</h2>
                    <p className="text-gray-700">{item.description}</p>

                    <p className="mt-2 text-lg font-bold text-[#8c6e4f]">Starting Bid: {item.startingPrice} ETB</p>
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
