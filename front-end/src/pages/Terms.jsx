import React from "react";
import { useNavigate } from "react-router-dom";

const Terms = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-full flex flex-col justify-center items-center bg-gradient-to-b from-[#4e3629] to-[#d2b48c] p-10">
      <h1 className="text-4xl font-bold text-black mb-8">Terms and Conditions</h1>
      
      <div className="bg-[#8b6c53] p-8 rounded-2xl shadow-2xl text-center w-full max-w-3xl">
        <p className="text-black text-lg mb-5 text-justify">
          Welcome to Vintage Auction. By registering and using our platform, you agree to the following terms:
        </p>
        <div className="text-black text-lg space-y-3 mb-6">
          <p>1. You must provide accurate information during registration.</p>
          <p>2. The website is strictly for legal transactions and must not be used for fraudulent activities.</p>
          <p>3. All bids placed in an auction are legally binding. Once a bid is placed, it cannot be withdrawn.</p>
          <p>4. Sellers must ensure that all items listed are authentic and accurately described.</p>
          <p>5. Any violation of these terms may result in account suspension or permanent banning from the platform.</p>
          <p>6. Vintage Auction reserves the right to update these terms at any time without prior notice.</p>
        </div>

        <p className="text-black text-lg">
          By continuing to use this website, you confirm that you have read, understood, and agreed to these Terms and Conditions.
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

export default Terms;
