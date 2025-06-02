import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "/src/components/Footer.jsx";
import Header from "/src/components/Header.jsx";

const PAGE_SIZE = 5;

const MyBids = () => {
  const navigate = useNavigate();
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState("");
  const [page, setPage] = useState(1);

  const accessToken = localStorage.getItem("accessToken");

  useEffect(() => {
    const fetchBids = async () => {
      setLoading(true);
      setError(null);

      if (!accessToken) {
        setError("No access token found.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch("http://localhost:8081/api/bids/user", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
        });

        const result = await response.json();

        if (!response.ok || result.status !== "success") {
          setError(result.message || "Failed to fetch bids");
          setLoading(false);
          return;
        }

        setMessage(result.message || "");
        setBids(Array.isArray(result.data) ? result.data : []);
      } catch (err) {
        setError("Error fetching bids: " + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchBids();
  }, [navigate, accessToken]);

  // Frontend pagination logic
  const totalPages = Math.ceil(bids.length / PAGE_SIZE);
  const startIdx = (page - 1) * PAGE_SIZE;
  const currentBids = bids.slice(startIdx, startIdx + PAGE_SIZE);

  const handlePrevPage = () => {
    if (page > 1) setPage((prev) => prev - 1);
  };
  const handleNextPage = () => {
    if (page < totalPages) setPage((prev) => prev + 1);
  };
const getPaymentStatusColor = (status) => {
  switch (status) {
    case "PAID":
      return "text-green-600 font-semibold";
    case "FAILED":
      return "text-red-600 font-semibold";
    case "PENDING":
      return "text-gray-500 font-medium";
    default:
      return "text-gray-500";
  }
};

  const getStatus = (bid) => {
  if (bid.userWon) {
    return <span className="text-green-600 font-semibold">Won</span>;
  }

  if (!bid.auctionEndDate) return "-";

  const now = new Date();
  const auctionEnd = new Date(bid.auctionEndDate);

  if (now < auctionEnd) {
    return <span className="text-blue-600 font-semibold">Ongoing</span>;
  }

  return <span className="text-red-600 font-semibold">Lost</span>;
};


  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <section className="bg-white py-12 flex-grow">
        <div className="container mx-auto px-6">
          <h1 className="text-3xl font-bold mb-6 text-center text-[#8c6e4f]">My Bids</h1>

          {loading ? (
            <p className="text-center text-gray-600">Loading bids...</p>
          ) : error ? (
            <p className="text-center text-red-600">Error: {error}</p>
          ) : bids.length === 0 ? (
            <p className="text-center text-gray-600">{message || "No bids found."}</p>
          ) : (
            <>
              <table className="w-full border-collapse shadow-lg">
                <thead>
                  <tr className="bg-[#f9f5f0]">
                    <th className="border p-4 text-left text-[#8c6e4f]">Auction Title</th>
                    <th className="border p-4 text-left text-[#8c6e4f]">Bid Amount</th>
                    <th className="border p-4 text-left text-[#8c6e4f]">Bid Time</th>
                    <th className="border p-4 text-left text-[#8c6e4f]">Status</th>
                    <th className="border p-4 text-left text-[#8c6e4f]">Payment Status</th>

                  </tr>
                </thead>
                <tbody>
                  {currentBids.map((bid) => (
                    <tr key={bid.id} className="hover:bg-[#efebd3] transition duration-300">
                      <td className="border p-4 text-gray-700">{bid.auctionTitle}</td>
                      <td className="border p-4 text-gray-700">{`${Number(bid.amount || 0).toFixed(2)} ETB`}</td>
                      <td className="border p-4 text-gray-700">{new Date(bid.bidTime).toLocaleString()}</td>
                      <td className="border p-4 text-gray-700">{getStatus(bid)}</td>
                      <td className={`border p-4 ${getPaymentStatusColor(bid.paymentStatus)}`}>
                        {bid.paymentStatus || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination Controls */}
              <div className="flex justify-center mt-6 space-x-4">
                <button
                  onClick={handlePrevPage}
                  disabled={page === 1}
                  className={`px-4 py-2 rounded ${
                    page === 1
                      ? "bg-gray-300 cursor-not-allowed"
                      : "bg-[#8c6e4f] text-white hover:bg-[#6e5b3a]"
                  }`}
                >
                  Previous
                </button>

                <span className="flex items-center font-semibold">
                  Page {page} of {totalPages}
                </span>

                <button
                  onClick={handleNextPage}
                  disabled={page === totalPages}
                  className={`px-4 py-2 rounded ${
                    page === totalPages
                      ? "bg-gray-300 cursor-not-allowed"
                      : "bg-[#8c6e4f] text-white hover:bg-[#6e5b3a]"
                  }`}
                >
                  Next
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default MyBids;
