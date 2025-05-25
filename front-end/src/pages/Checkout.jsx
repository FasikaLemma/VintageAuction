import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { bids = [], totalAmount = 0 } = location.state || {};

  const [showModal, setShowModal] = useState(false);

  const handlePayment = (e) => {
    e.preventDefault();
    setShowModal(true);
  };

  const confirmPayment = () => {
    const transactionId = `TXN-${Date.now()}`;
    navigate("/order-confirmation", {
      state: {
        transactionId,
        totalAmount,
        paidBids: bids,
      },
    });
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-[#4e3629] to-[#d2b48c] py-12">
      <h1 className="text-3xl font-bold text-[#3b3024] mb-6">Checkout</h1>

      <div className="bg-[#8b6c53] p-8 rounded-lg shadow-lg w-96 text-center">
        <h2 className="text-2xl font-bold text-white mb-4">Complete Your Payment</h2>

        {bids.length === 0 ? (
          <p className="text-white mb-4">No bids selected for payment.</p>
        ) : (
          <>
            <div className="text-white text-left">
              {bids.map((bid) => (
                <p key={bid.auction_id} className="mb-2">
                  {bid.title}: <span className="font-bold">${bid.winning_bid}</span>
                </p>
              ))}
            </div>

            <p className="text-white text-lg font-bold mt-4">Total: ${totalAmount}</p>

            <form onSubmit={handlePayment} className="flex flex-col mt-4">
              <button
                type="submit"
                className="w-full p-3 bg-black text-white rounded-full font-bold cursor-pointer shadow-lg hover:bg-[#5e4c3a]"
              >
                Pay Now
              </button>
            </form>
          </>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg text-center max-w-sm w-full">
            <h3 className="text-xl font-semibold text-[#4e3629] mb-4">Payment Successful!</h3>
            <p className="text-gray-700 mb-4">
              Your payment for the following bids was successful:
            </p>
            <ul className="text-left text-sm text-gray-600 mb-4 max-h-40 overflow-y-auto">
              {bids.map((bid) => (
                <li key={bid.auction_id}>
                  • {bid.title} - <strong>${bid.winning_bid}</strong>
                </li>
              ))}
            </ul>
            <button
              onClick={confirmPayment}
              className="mt-2 w-full bg-[#4e3629] hover:bg-[#3a2c21] text-white font-bold py-2 px-4 rounded-full"
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Checkout;
