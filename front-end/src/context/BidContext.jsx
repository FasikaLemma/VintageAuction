import React, { createContext, useState, useEffect } from "react";

export const BidContext = createContext();

export const BidProvider = ({ children }) => {
  const [bids, setBids] = useState([]);
  const [wonAuctions, setWonAuctions] = useState([]);

  // This effect checks expired bids and moves them to won list
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const newWon = [];

      const remainingBids = bids.filter((bid) => {
        const endTime = new Date(bid.end_time);
        if (endTime <= now) {
          newWon.push(bid);
          return false;
        }
        return true;
      });

      if (newWon.length > 0) {
        setWonAuctions((prev) => [...prev, ...newWon]);
        setBids(remainingBids);
      }
    }, 1000); // check every second

    return () => clearInterval(interval);
  }, [bids]);

  const placeBid = (auction, amount) => {
    setBids((prev) => [
      ...prev,
      {
        ...auction,
        bidAmount: amount,
        placedAt: new Date(),
      },
    ]);
  };

  return (
    <BidContext.Provider value={{ bids, wonAuctions, placeBid }}>
      {children}
    </BidContext.Provider>
  );
};
