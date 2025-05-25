import React, { useEffect, useState } from "react";
import AdminHeader from "../components/AdminHeader";
import Footer from "../components/Footer";

const AdminPayments = () => {
    const [payments, setPayments] = useState([]);
    const [isUpdating, setIsUpdating] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);

    useEffect(() => {
        fetchPayments();
    }, []);

    const fetchPayments = async () => {
        try {
            const response = await fetch("http://localhost/vintage-auction/auction-backend/getPayments.php");
            const data = await response.json();

            if (data.success) {
                setPayments(data.data);
            } else {
                console.error("Failed to fetch payments");
            }
        } catch (error) {
            console.error("Error fetching payments:", error);
        }
    };

    const updatePaymentStatus = async (bidId, status) => {
        try {
            setIsUpdating(true);
            setErrorMessage(null);
            setSuccessMessage(null);

            const response = await fetch("http://localhost/vintage-auction/auction-backend/updatePayment.php", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ bid_id: bidId, payment_status: status }),
            });

            const data = await response.json();

            if (data.success) {
                setSuccessMessage("Payment status updated successfully.");
                fetchPayments();
            } else {
                setErrorMessage("Failed to update payment status.");
            }
        } catch (error) {
            console.error("Error updating payment:", error);
            setErrorMessage("Error updating payment.");
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-[#f9f5f0]">
            <AdminHeader />
            <section className="flex-grow py-12 mx-auto max-w-screen-md bg-white rounded-lg shadow-lg p-6">
                <h1 className="text-3xl font-bold mb-8 text-center text-[#8c6e4f]">Manage Payments</h1>

                {successMessage && (
                    <div className="mb-4 text-green-600 bg-green-100 p-4 rounded-lg text-center">
                        {successMessage}
                    </div>
                )}

                <table className="w-full table-auto border-collapse mb-6">
                    <thead>
                        <tr className="bg-[#8c6e4f] text-white">
                            <th className="p-4 text-left">Auction Title</th>
                            <th className="p-4 text-left">Bidder</th>
                            <th className="p-4 text-left">Winning Bid</th>
                            <th className="p-4 text-left">Payment Status</th>
                            <th className="p-4 text-left">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {payments.map((payment) => (
                            <tr key={payment.bid_id} className="border-t border-b hover:bg-gray-100">
                                <td className="p-4">{payment.auction_title}</td>
                                <td className="p-4">{payment.bidder_name}</td>
                                <td className="p-4">${payment.winning_bid}</td>
                                <td className="p-4">{payment.payment_status}</td>
                                <td className="p-4">
                                    {payment.payment_status === "Pending" ? (
                                        <button
                                            onClick={() => updatePaymentStatus(payment.bid_id, "Paid")}
                                            className="bg-[#8c6e4f] text-white px-4 py-2 rounded focus:outline-none hover:bg-[#b69a6b]"
                                        >
                                            Mark as Paid
                                        </button>
                                    ) : (
                                        <span className="text-green-600 font-bold">Paid</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {errorMessage && (
                    <div className="mt-4 text-red-600 bg-red-100 p-4 rounded-lg text-center">
                        {errorMessage}
                    </div>
                )}
            </section>
            <Footer />
        </div>
    );
};

export default AdminPayments;
