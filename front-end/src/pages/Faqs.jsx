import React, { useState, useEffect, useContext } from "react";
import AdminHeader from "../components/AdminHeader";
import Footer from "../components/Footer";
import { AuthContext } from "../context/AuthContext"; // Adjust path if needed

const Faqs = () => {
    const { accessToken } = useContext(AuthContext);

    const [faqs, setFaqs] = useState([]);
    const [newQuestion, setNewQuestion] = useState("");
    const [newAnswer, setNewAnswer] = useState("");
    const [error, setError] = useState("");

    // Fetch FAQs from backend
    const fetchFaqs = async () => {
        try {
            const response = await fetch("http://localhost:8081/api/faqs", {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
            });

            if (!response.ok) {
                throw new Error("Failed to fetch FAQs");
            }

            const data = await response.json();
            setFaqs(data);
        } catch (err) {
            setError(err.message);
        }
    };

    useEffect(() => {
        if (accessToken) {
            fetchFaqs();
        }
    }, [accessToken]);

    const handleAddFAQ = async () => {
        if (!newQuestion || !newAnswer) {
            setError("Both question and answer are required.");
            return;
        }

        try {
            const response = await fetch("http://localhost:8081/api/faqs", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${accessToken}`,
                },
                body: JSON.stringify({
                    question: newQuestion,
                    answer: newAnswer,
                }),
            });

            if (!response.ok) {
                throw new Error("Failed to add FAQ");
            }

            const newFaq = await response.json();
            setFaqs([newFaq, ...faqs]);
            setNewQuestion("");
            setNewAnswer("");
            setError("");
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDeleteFAQ = async (faqId) => {
        try {
            const response = await fetch(`http://localhost:8081/api/faqs/${faqId}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            });

            if (!response.ok) {
                throw new Error("Failed to delete FAQ");
            }

            setFaqs(faqs.filter(faq => faq.id !== faqId));
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-white">
            <AdminHeader />
            <div className="flex-grow container mx-auto p-6 text-[#3b3024]">
                <h1 className="text-3xl font-bold mb-6 text-center">Help & Support</h1>
                <p className="text-lg text-center">
                    Need assistance? Browse through our FAQ or contact our support team.
                </p>

                {error && (
                    <div className="text-red-600 text-center my-4">{error}</div>
                )}

                {/* FAQ Table */}
                <div className="mt-6">
                    <h2 className="text-2xl font-semibold mb-2">Frequently Asked Questions</h2>
                    <div className="overflow-x-auto">
                        <table className="min-w-full border border-gray-300 bg-[#f8f4e3] shadow-md rounded-lg">
                            <thead>
                                <tr className="bg-[#503e35] text-white">
                                    <th className="px-4 py-2 text-left">Question</th>
                                    <th className="px-4 py-2 text-left">Answer</th>
                                    <th className="px-4 py-2 text-left">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {faqs.length > 0 ? (
                                    faqs.map((faq) => (
                                        <tr key={faq.id} className="border-b border-gray-300 hover:bg-gray-100">
                                            <td className="px-4 py-2 font-bold">{faq.question}</td>
                                            <td className="px-4 py-2">{faq.answer}</td>
                                            <td className="px-4 py-2">
                                                <button
                                                    onClick={() => handleDeleteFAQ(faq.id)}
                                                    className="bg-red-600 text-white px-3 py-1 rounded-md hover:bg-red-700"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="3" className="px-4 py-2 text-center">
                                            No FAQs available.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Add New FAQ */}
                <div className="mt-6">
                    <h2 className="text-2xl font-semibold mb-2">Add a New FAQ</h2>
                    <div className="bg-[#f8f4e3] p-4 rounded-lg shadow-md">
                        <input
                            type="text"
                            placeholder="Enter question"
                            value={newQuestion}
                            onChange={(e) => setNewQuestion(e.target.value)}
                            className="w-full p-2 border rounded-md mb-2"
                        />
                        <textarea
                            placeholder="Enter answer"
                            value={newAnswer}
                            onChange={(e) => setNewAnswer(e.target.value)}
                            className="w-full p-2 border rounded-md mb-2"
                            rows="3"
                        />
                        <button
                            onClick={handleAddFAQ}
                            className="bg-[#503e35] text-white px-4 py-2 rounded-md hover:bg-[#3b3024]"
                        >
                            Add FAQ
                        </button>
                    </div>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default Faqs;
