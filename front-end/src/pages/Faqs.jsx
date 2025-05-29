import { useContext, useEffect, useState } from "react";
import { FaChevronDown, FaChevronUp } from "react-icons/fa";
import AdminHeader from "../components/AdminHeader";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { AuthContext } from "../context/AuthContext";

export const Help = () => {
    const [faqs, setFaqs] = useState([]);
    const [openIndex, setOpenIndex] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);

    const { accessToken } = useContext(AuthContext);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            setIsAdmin(parsedUser.role === "admin");
        }
    }, []);

    useEffect(() => {
        const fetchFaqs = async () => {
            try {
                const response = await fetch("http://localhost:8081/api/faqs", {
                    method: "GET",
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
            } catch (error) {
                console.error("Error fetching FAQs:", error.message);
            }
        };

        if (accessToken) {
            fetchFaqs();
        }
    }, [accessToken]);

    const toggleFAQ = (index) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <div className="flex flex-col min-h-screen bg-gradient-to-b from-[#d2b48c] to-[#4e3629] text-[#3b3024]">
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

                        {faqs.length === 0 && (
                            <p className="text-center text-white mt-4">No FAQs available.</p>
                        )}
                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
};

export default Help;
