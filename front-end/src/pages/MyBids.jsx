import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "/src/components/Footer.jsx";
import Header from "/src/components/Header.jsx";

const MyBids = () => {
  const navigate = useNavigate();
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState("");
    const accessToken=localStorage.getItem("accessToken");

  useEffect(() => {
    const fetchBids = async () => {
      try {

        if (!accessToken) {
          setError("No access token found.");
          setLoading(false);
          return;
        }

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
  }, [navigate]);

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
                    <th className="border p-4 text-left text-[#8c6e4f]">Payment Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bids.map((bid) => (
                    <tr key={bid.id} className="hover:bg-[#efebd3] transition duration-300">
                      <td className="border p-4 text-gray-700">{bid.title}</td>
                      <td className="border p-4 text-gray-700">
                        {`${Number(bid.amount || 0).toFixed(2)} ETB`}
                      </td>
                      <td className="border p-4 text-gray-700">
                        {new Date(bid.bid_time).toLocaleString()}
                      </td>
                      <td className="border p-4 text-gray-700">
                        {bid.payment_status ? bid.payment_status : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default MyBids;
