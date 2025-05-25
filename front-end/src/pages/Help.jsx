import React, { useState } from "react";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import AdminHeader from "../components/AdminHeader";
import Footer from "../components/Footer";
import Header from "../components/Header";

export const Help = () => {
    const [faqs, setFaqs] = useState([
        { id: 1, question: "What is this auction platform?", answer: "This is a platform for vintage items auction." },
        { id: 2, question: "How can I participate?", answer: "You can register and place bids on available items." },
        { id: 3, question: "Is there a fee to participate?", answer: "Participation is free, but there may be a small fee for successful bids." },
    ]);
    const [openIndex, setOpenIndex] = useState(null);
    const [isAdmin, setIsAdmin] = useState(true);  // Assuming the user is an admin for demo purposes

    const toggleFAQ = (index) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <div className="flex flex-col min-h-screen bg-gradient-to-b from-[#d2b48c] to-[#4e3629] text-[#3b3024]">
            {/* Render correct header based on role */}
            {isAdmin ? <AdminHeader /> : <Header />}

            <div className="container mx-auto p-6 max-w-3xl flex-grow">
                <h1 className="text-4xl font-extrabold text-center mb-4">Help & Support</h1>
                <p className="text-lg text-center text-[#6b5b4f]">
                    Need assistance? Browse through our FAQ or contact our support team for help.
                </p>

                <div className="mt-6">
                    <h2 className="text-2xl font-semibold text-center mb-4">Frequently Asked Questions</h2>

                    <div className="space-y-4">
                        {faqs.map((faq, index) => (
                            <div
                                key={faq.id}
                                className="bg-white p-5 rounded-2xl shadow-lg transition duration-300 hover:shadow-xl"
                            >
                                <button
                                    onClick={() => toggleFAQ(index)}
                                    className="w-full flex justify-between items-center text-lg font-semibold focus:outline-none"
                                >
                                    {faq.question}
                                    <span className="text-[#8a6f54] text-xl">
                                        {openIndex === index ? <FaChevronUp /> : <FaChevronDown />}
                                    </span>
                                </button>

                                <div
                                    className={`transition-all duration-300 overflow-hidden ${
                                        openIndex === index ? "max-h-40 opacity-100 mt-2" : "max-h-0 opacity-0"
                                    }`}
                                >
                                    <p className="text-gray-700">{faq.answer}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default Help;
