import React, { useState } from "react";
import AdminHeader from "../components/AdminHeader";
import Footer from "../components/Footer";

export const Faqs = () => {
    // Define dummy data directly in the component
    const dummyFaqs = [
        { id: 1, question: "What is this auction platform?", answer: "This is a platform for vintage items auction." },
        { id: 2, question: "How can I participate?", answer: "You can register and place bids on available items." },
        { id: 3, question: "Is there a fee to participate?", answer: "Participation is free, but there may be a small fee for successful bids." },
    ];

    const [faqs, setFaqs] = useState(dummyFaqs);
    const [newQuestion, setNewQuestion] = useState("");
    const [newAnswer, setNewAnswer] = useState("");

    const handleAddFAQ = () => {
        if (!newQuestion || !newAnswer) return;

        const newFaq = {
            id: faqs.length + 1,
            question: newQuestion,
            answer: newAnswer,
        };

        setFaqs([newFaq, ...faqs]);
        setNewQuestion("");
        setNewAnswer("");
    };

    const handleDeleteFAQ = (faqId) => {
        setFaqs(faqs.filter(faq => faq.id !== faqId));
    };

    return (
        <div className="flex flex-col min-h-screen bg-white">
            <AdminHeader />
            <div className="flex-grow container mx-auto p-6 text-[#3b3024]">
                <h1 className="text-3xl font-bold mb-6 text-center">Help & Support</h1>
                <p className="text-lg text-center">
                    Need assistance? Browse through our FAQ or contact our support team.
                </p>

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
