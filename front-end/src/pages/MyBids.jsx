import React, { useEffect, useState } from "react";
import Footer from "/src/components/Footer.jsx";
import Header from "/src/components/Header.jsx";

const MyBids = () => {
  const [pendingBids, setPendingBids] = useState([]);
  const [wonBids, setWonBids] = useState([]);

  useEffect(() => {
    const storedBids = JSON.parse(localStorage.getItem("bids")) || [];
    const currentTime = Date.now();

    const pending = storedBids.filter(bid => new Date(bid.end_time).getTime() > currentTime);
    const won = storedBids.filter(bid => new Date(bid.end_time).getTime() <= currentTime);

    setPendingBids(pending);
    setWonBids(won);
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <section className="bg-white py-12 flex-grow">
        <div className="container mx-auto px-6">
          <h1 className="text-3xl font-bold mb-6 text-center text-[#8c6e4f]">My Bids</h1>

          {pendingBids.length === 0 && wonBids.length === 0 ? (
            <p className="text-center text-gray-600">No bids found.</p>
          ) : (
            <>
              {pendingBids.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold mb-4">Pending Bids</h2>
                  <table className="w-full border-collapse shadow-lg">
                    <thead>
                      <tr className="bg-[#f9f5f0]">
                        <th className="border p-4 text-left text-[#8c6e4f]">Auction Title</th>
                        <th className="border p-4 text-left text-[#8c6e4f]">Bid Amount</th>
                        <th className="border p-4 text-left text-[#8c6e4f]">Bid Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingBids.map((bid, index) => (
                        <tr key={index} className="hover:bg-[#efebd3] transition duration-300">
                          <td className="border p-4 text-gray-700">{bid.title}</td>
                          <td className="border p-4 text-gray-700">{`${Number(bid.amount).toFixed(2)} ETB`}</td>
                          <td className="border p-4 text-gray-700">{new Date(bid.bidTime).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {wonBids.length > 0 && (
                <div>
                  <h2 className="text-2xl font-bold mb-4">Won Auctions</h2>
                  <table className="w-full border-collapse shadow-lg">
                    <thead>
                      <tr className="bg-[#f9f5f0]">
                        <th className="border p-4 text-left text-[#8c6e4f]">Auction Title</th>
                        <th className="border p-4 text-left text-[#8c6e4f]">Bid Amount</th>
                        <th className="border p-4 text-left text-[#8c6e4f]">Bid Time</th>
                      </tr>
                    </thead>
                    <tbody>
                      {wonBids.map((bid, index) => (
                        <tr key={index} className="hover:bg-[#efebd3] transition duration-300">
                          <td className="border p-4 text-gray-700">{bid.title}</td>
                          <td className="border p-4 text-gray-700">{`${Number(bid.amount).toFixed(2)} ETB`}</td>
                          <td className="border p-4 text-gray-700">{new Date(bid.bidTime).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default MyBids;
