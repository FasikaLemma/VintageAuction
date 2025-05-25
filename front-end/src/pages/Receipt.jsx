import { jsPDF } from "jspdf";
import "jspdf-autotable";
import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Footer from "../components/Footer";
import Header from "../components/Header";

const Receipt = () => {
    const location = useLocation();
    const [receiptData, setReceiptData] = useState(null);
    const [error, setError] = useState("");

    const queryParams = new URLSearchParams(location.search);
    const tx_ref = queryParams.get("transaction_id");

    useEffect(() => {
        const fetchReceiptData = async () => {
            if (!tx_ref) {
                setError("Transaction reference is missing.");
                return;
            }

            try {
                const response = await fetch(
                    `http://localhost/vintage-auction/auction-backend/getReceipt.php?tx_ref=${tx_ref}`
                );
                const data = await response.json();

                if (data.status === "success") {
                    setReceiptData(data.transaction_details);
                } else {
                    setError(data.message || "Failed to fetch receipt.");
                }
            } catch (error) {
                setError("Error fetching receipt. Please try again later.");
            }
        };

        fetchReceiptData();
    }, [tx_ref]);

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-red-100 text-red-600 text-xl font-bold">
                <p>{error}</p>
            </div>
        );
    }

    if (!receiptData) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 text-gray-600 text-xl">
                <p>Loading receipt data...</p>
            </div>
        );
    }

    const handleDownloadReceipt = () => {
        if (!receiptData) return;

        const doc = new jsPDF();
        doc.setFontSize(20);
        doc.text("Vintage Auction - Payment Receipt", 15, 20);

        doc.setFontSize(12);
        doc.text(`Transaction ID: ${receiptData.tx_ref}`, 15, 40);
        doc.text(`Payment Method: ${receiptData.method || 'N/A'}`, 15, 50);
        doc.text(`Date: ${receiptData.transaction_date ? new Date(receiptData.transaction_date).toLocaleString() : "N/A"}`, 15, 60);

        const tableData = [
            ["Total Paid", `${receiptData.transaction_amount} ${receiptData.currency}`],
            ["Processing Fee", `${receiptData.charge || '0.00'} ${receiptData.currency}`],
            ["Payment Status", receiptData.status],
        ];

        doc.autoTable({
            startY: 80,
            head: [["Description", "Amount"]],
            body: tableData,
            theme: "grid",
            headStyles: { fillColor: [62, 81, 181] },
        });

        doc.save(`receipt_${receiptData.tx_ref}.pdf`);
    };

    return (
        <div className="flex flex-col min-h-screen bg-gray-100">
            <Header />

            <main className="flex-grow container mx-auto py-12 px-6">
                <div className="max-w-lg mx-auto bg-white shadow-lg rounded-lg p-8">
                    <h2 className="text-3xl font-bold text-gray-800 text-center mb-6">Payment Receipt</h2>

                    <div className="border-b pb-4 mb-4">
                        <p className="text-gray-600"><strong>Transaction ID:</strong> {receiptData.tx_ref}</p>
                        <p className="text-gray-600"><strong>First Name:</strong> {receiptData.first_name}</p>
                        <p className="text-gray-600"><strong>Last Name:</strong> {receiptData.last_name}</p>
                        <p className="text-gray-600"><strong>email:</strong> {receiptData.email}</p>
                        <p className="text-gray-600"><strong>Payment Method:</strong> {receiptData.method || 'Mobile Banking'}</p>
                        <p className="text-gray-600"><strong>Date:</strong> {receiptData.transaction_date ? new Date(receiptData.transaction_date).toLocaleString() : "N/A"}</p>
                    </div>

                    <div className="text-lg border-t pt-4">
                        <p className="flex justify-between"><span className="font-semibold">Total Paid:</span> {receiptData.total_transaction_amount} {receiptData.currency}</p>
                        <p className="flex justify-between"><span className="font-semibold">Processing Fee:</span> {receiptData.charge || '0.00'} {receiptData.currency}</p>
                    </div>

                    <button
                        onClick={handleDownloadReceipt}
                        className="mt-6 w-full bg-[#4e3629] hover:bg-[#67494d] text-white font-bold py-3 px-6 rounded-lg text-lg"
                    >
                        Download Receipt (PDF)
                    </button>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default Receipt;
