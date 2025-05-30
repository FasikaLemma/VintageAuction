import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const PaymentVerification = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [message, setMessage] = useState("Verifying payment...");
    const [loading, setLoading] = useState(true);
    const [paymentData, setPaymentData] = useState(null);

    useEffect(() => {
        const urlParams = new URLSearchParams(location.search);
        const transactionId = urlParams.get("transaction_id");

        if (!transactionId) {
            setMessage("Invalid transaction ID.");
            setLoading(false);
            return;
        }

        verifyPayment(transactionId);
    }, [location.search]);

    const verifyPayment = async (transactionId) => {
        const accessToken = localStorage.getItem("accessToken");

        if (!accessToken) {
            setMessage("You must be logged in to verify payment.");
            setLoading(false);
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:8081/api/payment/verify?tx_ref=${transactionId}`,
                {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${accessToken}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            const data = await response.json();
            setLoading(false);

            if (data.status === "success") {
                setMessage("Payment successful! Redirecting...");

                const receiptData = {
                    ...data.data,
                    transaction_id: transactionId,
                };

                setPaymentData(receiptData);

                setTimeout(() => {
                    navigate("/order-confirmation", { state: { receiptData } });
                }, 3000);
            } else {
                setMessage("Payment verification failed. Please try again.");
            }
        } catch (error) {
            console.error("Verification error:", error);
            setMessage("Error verifying payment. Please try again.");
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-[#4e3629] to-[#d2b48c] py-12">
            <h1 className="text-3xl font-bold text-[#3b3024] mb-6">Payment Verification</h1>

            <div className="bg-[#8b6c53] p-8 rounded-lg shadow-lg w-96 text-center">
                {loading ? (
                    <p className="text-white text-lg font-bold">Verifying payment...</p>
                ) : (
                    <p className={`text-lg font-bold ${message.includes("successful") ? "text-green-500" : "text-red-500"}`}>
                        {message}
                    </p>
                )}
            </div>
        </div>
    );
};

export default PaymentVerification;
