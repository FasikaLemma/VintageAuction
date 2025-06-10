import { useNavigate } from "react-router-dom";

const OrderConfirmation = () => {
    const navigate = useNavigate();
   const searchParams = new URLSearchParams(location.search);
const transactionId = searchParams.get("transaction_id") || location.state?.receiptData?.transaction_id;

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-[#4e3629] to-[#d2b48c] py-12">
            <div className="bg-[#8b6c53] p-8 rounded-lg shadow-lg w-96 text-center">
                <h2 className="text-3xl font-bold text-white mb-4">Payment Successful!</h2>

                {transactionId && (
                    <p className="text-white font-semibold mb-2">
                        Transaction ID: <span className="font-bold">{transactionId}</span>
                    </p>
                )}

                <p className="text-white mb-4">Thank you for your purchase. Your order has been confirmed.</p>
                <p className="text-white mb-4">You will receive an email with further details on shipping and auction completion.</p>

                {transactionId && (
                   <button
                onClick={() => {
                    navigate(`/receipt?transaction_id=${transactionId}`);
                }}
                    className="w-full p-3 bg-[#4e3629] hover:bg-[#67494d] text-white rounded-full font-bold cursor-pointer shadow-lg mb-4"
                    >
                    View Receipt
                    </button>

                )}

                <button
                    onClick={() => navigate("/dashboard")}
                    className="w-full p-3 bg-black text-white rounded-full font-bold cursor-pointer shadow-lg hover:bg-[#5e4c3a]"
                >
                    Go to Dashboard
                </button>
            </div>
        </div>
    );
};

export default OrderConfirmation;
