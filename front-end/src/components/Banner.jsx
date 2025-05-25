import React from "react";

const Banner = () => {
    return (
        <section
            className="relative bg-cover bg-center py-20 text-left text-white"
            style={{ backgroundImage: "url('public/images/photo.jpg')" }}
        >
            <div className="absolute inset-0 bg-black bg-opacity-50"></div>
            <div className="relative z-10 px-8">
                <h1 className="text-4xl font-bold mb-4">Discover Timeless Auctions</h1>
                
            </div>
        </section>
    );
};

export default Banner;