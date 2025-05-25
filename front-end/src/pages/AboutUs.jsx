import React, { useEffect, useState } from "react";
import { FaCheckCircle, FaEnvelope, FaGlobe, FaPhoneAlt } from "react-icons/fa";
import AdminHeader from "../components/AdminHeader";
import Footer from "../components/Footer";
import Header from "../components/Header";

const About = () => {
    const [isAdmin, setIsAdmin] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("http://localhost/vintage-auction/auction-backend/get_user_role.php", {
            method: "GET",
            credentials: "include",
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                return response.json();
            })
            .then((data) => {
                if (data.status === "success" && data.role) {
                    const role = data.role.trim().toLowerCase();
                    setIsAdmin(role === "admin");
                } else {
                    console.error("Role not found in session or invalid response:", data);
                    setIsAdmin(false);
                }
            })
            .catch((error) => {
                console.error("Fetch error:", error);
                setIsAdmin(false);
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    if (loading) {
        return (
            <div className="flex min-h-screen justify-center items-center text-2xl font-semibold">
                Loading...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#d2b48c] to-[#4e3629] text-[#3b3024] font-serif">

            {isAdmin ? <AdminHeader /> : <Header />}

            <div className="container mx-auto px-6 py-12 max-w-4xl">
                {/* About Section with Brown Border */}
                <div className="border-4 border-[#6b4f3a] rounded-3xl p-8 shadow-lg bg-gradient-to-br from-[#fdf8e6] to-[#e9dbc2]">
                    
                    {/* Introduction */}
                    <h1 className="text-4xl font-bold mb-4 text-center text-[#3b3024]">About Us</h1>
                    <p className="text-md text-[#6b5b4f] leading-relaxed text-center max-w-2xl mx-auto">
                        Welcome to <span className="font-semibold">Vintage Auction</span>, where history meets passion. 
                        We curate and auction rare, high-value vintage collectibles, ensuring each piece finds its rightful home.
                    </p>

                    {/* Mission Section */}
                    <div className="mt-6 text-center">
                        <h2 className="text-2xl font-semibold mb-2 text-[#3b3024]">Our Mission</h2>
                        <p className="text-gray-800 text-sm leading-relaxed">
                            At <span className="font-semibold">Vintage Auction</span>, we are committed to preserving the legacy of rare artifacts. 
                            Our platform bridges the gap between collectors, historians, and enthusiasts by ensuring authenticity and excellence in every transaction.
                        </p>
                    </div>

                    {/* What We Offer Section */}
                    <div className="mt-6 text-center">
                        <h2 className="text-2xl font-semibold mb-2 text-[#3b3024]">What We Offer</h2>
                        <ul className="list-none space-y-2 text-gray-800 text-sm">
                            {[ 
                                "Carefully curated vintage and antique auctions",
                                "Expert authentication and appraisal services",
                                "Secure global shipping and handling",
                                "Exclusive networking for collectors and investors"
                            ].map((item, index) => (
                                <li key={index} className="flex justify-center items-center hover:text-[#6b4f3a] transition-colors duration-200">
                                    <FaCheckCircle className="mr-2 text-[#6b4f3a]" /> {item}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact Section */}
                    <div className="mt-6 text-center">
                        <h2 className="text-2xl font-semibold mb-2 text-[#3b3024]">Contact Us</h2>
                        <p className="text-gray-800 text-sm">
                            Have a question or looking to consign a rare piece? Our team is here to assist you.
                        </p>
                        <div className="mt-4 space-y-2 text-sm text-[#3b3024]">
                            {[ 
                                { icon: <FaEnvelope className="mr-2 text-[#8a6f54]" />, text: "support@vintageauction.com" },
                                { icon: <FaPhoneAlt className="mr-2 text-[#8a6f54]" />, text: "(123) 456-7890" },
                                { icon: <FaGlobe className="mr-2 text-[#8a6f54]" />, text: "www.vintageauction.com" }
                            ].map((contact, index) => (
                                <p key={index} className="flex justify-center items-center hover:text-[#6b4f3a] transition-colors duration-200">
                                    {contact.icon} <span>{contact.text}</span>
                                </p>
                            ))}
                        </div>
                    </div>

                </div>
            </div>

            <Footer />
        </div>
    );
};

export default About;
