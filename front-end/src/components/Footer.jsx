import '@fortawesome/fontawesome-free/css/all.min.css';
import React from "react";
import { Link } from "react-router-dom";

export const Footer = () => {
    return (
        <footer className="bg-[#3b3024] text-white py-3 px-4 text-center">
            <div className="container mx-auto flex flex-col sm:flex-row justify-between items-center text-sm">
                {/* About Section */}
                <div className="text-center sm:text-left">
                    <h3 className="text-base font-bold">Vintage Auction</h3>
                    <p className="text-xs max-w-xs">
                        Bringing you the finest selection of vintage and antique items.
                    </p>
                </div>

                {/* Social Media */}
                <div className="flex gap-3 mt-2 sm:mt-0">
                    <a href="https://www.facebook.com/"><i className="fab fa-facebook text-[#c8b48a] text-lg hover:scale-110 transition-transform"></i></a>
                    <a href="https://www.x.com/"><i className="fab fa-twitter text-[#c8b48a] text-lg hover:scale-110 transition-transform"></i></a>
                    <a href="https://www.instagram.com/"><i className="fab fa-instagram text-[#c8b48a] text-lg hover:scale-110 transition-transform"></i></a>
                </div>

                {/* Links */}
                <div className="text-center sm:text-right">
                    <Link to="/help" className="text-[#c8b48a] hover:underline text-xs mx-2">Help</Link> |
                    <Link to="/AboutUs" className="text-[#c8b48a] hover:underline text-xs mx-2">About Us</Link>
                    <p className="text-xs mt-1">&copy; 2025 Vintage Auction | All Rights Reserved</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
