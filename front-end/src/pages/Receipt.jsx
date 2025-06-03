import { jsPDF } from "jspdf";
import "jspdf-autotable";
import { useEffect, useState } from "react";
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

            const accessToken = localStorage.getItem("accessToken");
            if (!accessToken) {
                setError("You must be logged in to view this receipt.");
                return;
            }

            try {
                const response = await fetch(
                    `http://localhost:8081/api/payment/receipt?tx_ref=${tx_ref}`,
                    {
                        headers: {
                            "Authorization": `Bearer ${accessToken}`,
                            "Content-Type": "application/json"
                        }
                    }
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

    const handleDownloadReceipt = () => {
        if (!receiptData) return;

        const doc = new jsPDF();
        doc.setFontSize(20);
        doc.text("Vintage Auction - Payment Receipt", 15, 20);

        doc.setFontSize(12);
        doc.text(`Transaction ID: ${receiptData.txRef}`, 15, 40);
        doc.text(`Name: ${receiptData.firstName} ${receiptData.lastName}`, 15, 50);
        doc.text(`Email: ${receiptData.email}`, 15, 60);
        doc.text(`Date: ${receiptData.transactionDate ? new Date(receiptData.transactionDate).toLocaleString() : "N/A"}`, 15, 70);
        doc.text(`Payment Method: Mobile Banking`, 15, 80); // Hardcoded, update if needed

        const tableData = [
            ["Total Paid", `${receiptData.totalTransactionAmount} ${receiptData.currency}`],
            ["Payment Status", receiptData.status || "Success"],
        ];

        doc.autoTable({
            startY: 90,
            head: [["Description", "Amount"]],
            body: tableData,
            theme: "grid",
            headStyles: { fillColor: [62, 81, 181] },
        });

        if (receiptData.items?.length > 0) {
            doc.text("Auction Items:", 15, doc.lastAutoTable.finalY + 10);
            receiptData.items.forEach((item, index) => {
                doc.text(`${index + 1}. ${item.auctionTitle} (ID: ${item.auctionId})`, 20, doc.lastAutoTable.finalY + 20 + (index * 10));
            });
        }

        doc.save(`receipt_${receiptData.txRef}.pdf`);
    };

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

    return (
        <div className="flex flex-col min-h-screen bg-gray-100">
            <Header />

            <main className="flex-grow container mx-auto py-12 px-6">
                <div className="max-w-lg mx-auto bg-white shadow-lg rounded-lg p-8">
                    <h2 className="text-3xl font-bold text-gray-800 text-center mb-6">Payment Receipt</h2>

                    <div className="border-b pb-4 mb-4">
                        <p className="text-gray-600"><strong>Transaction ID:</strong> {receiptData.txRef}</p>
                        <p className="text-gray-600"><strong>First Name:</strong> {receiptData.firstName}</p>
                        <p className="text-gray-600"><strong>Last Name:</strong> {receiptData.lastName}</p>
                        <p className="text-gray-600"><strong>Email:</strong> {receiptData.email}</p>
                        <p className="text-gray-600"><strong>Date:</strong> {receiptData.transactionDate ? new Date(receiptData.transactionDate).toLocaleString() : "N/A"}</p>
                        <p className="text-gray-600"><strong>Payment Method:</strong> Mobile Banking</p>
                    </div>


                    {receiptData.items?.length > 0 && (
                    <div className="mt-6">
                        <h3 className="text-lg font-bold mb-2">Purchased Auctions:</h3>
                        <ul className="list-disc list-inside text-gray-700">
                            {receiptData.items.map((item, index) => (
                                <li key={index} className="flex justify-between">
                                    <span>{item.auctionTitle}</span>
                                    <span>{item.amount} {receiptData.currency}</span> 
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="text-lg border-t pt-4">
                        <p className="flex justify-between"><span className="font-semibold">Total Paid:</span> {receiptData.totalTransactionAmount} {receiptData.currency}</p>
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
