import React from "react";
import { useNavigate } from "react-router-dom";

const Privacy = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-full flex flex-col justify-center items-center bg-gradient-to-b from-[#4e3629] to-[#d2b48c] p-10">
      <h1 className="text-4xl font-bold text-[#8c6e4f] mb-8">Privacy Policy</h1>

      <div className="bg-[#8b6c53] p-8 rounded-2xl shadow-2xl text-center w-full max-w-3xl">
        <p className="text-[#2e1c11] text-lg mb-5 text-justify">
          Vintage Auction is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your personal information:
        </p>
        <div className="text-[#2e1c11] text-lg space-y-3 mb-6">
          <p>1. We collect user information including names, email addresses, and payment details to provide our services.</p>
          <p>2. Your personal data is stored securely and will not be shared with third parties without your consent.</p>
          <p>3. Cookies and tracking technologies are used to improve your experience on our platform.</p>
          <p>4. Users have the right to access, update, or delete their personal data upon request.</p>
          <p>5. We may update this Privacy Policy periodically to comply with legal regulations.</p>
        </div>

        <p className="text-[#2e1c11] text-lg">
          By using Vintage Auction, you agree to this Privacy Policy and our data collection practices.
        </p>

        <button 
          onClick={() => navigate(-1)} 
          className="mt-8 p-3 bg-[#8c6e4f] text-white rounded-lg shadow-md hover:bg-[#5e4c3a] transition-colors duration-300">
          Back to Registration
        </button>
      </div>
    </div>
  );
};

export default Privacy;
