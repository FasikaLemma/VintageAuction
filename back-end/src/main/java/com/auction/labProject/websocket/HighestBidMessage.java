package com.auction.labProject.websocket;

import java.math.BigDecimal;

public class HighestBidMessage {
    private Integer auctionId;
    private BigDecimal highestBid;

    public HighestBidMessage() {}

    public HighestBidMessage(Integer auctionId, BigDecimal highestBid) {
        this.auctionId = auctionId;
        this.highestBid = highestBid;
    }

    public Integer getAuctionId() {
        return auctionId;
    }

    public void setAuctionId(Integer auctionId) {
        this.auctionId = auctionId;
    }

    public BigDecimal getHighestBid() {
        return highestBid;
    }

    public void setHighestBid(BigDecimal highestBid) {
        this.highestBid = highestBid;
    }
}
