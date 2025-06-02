package com.auction.labProject.dto;

public class ReceiptItemDTO {
    private Integer auctionId;
    private String auctionTitle;

    public ReceiptItemDTO() {}

    public ReceiptItemDTO(Integer auctionId, String auctionTitle) {
        this.auctionId = auctionId;
        this.auctionTitle = auctionTitle;
    }

    public Integer getAuctionId() {
        return auctionId;
    }

    public void setAuctionId(Integer auctionId) {
        this.auctionId = auctionId;
    }

    public String getAuctionTitle() {
        return auctionTitle;
    }

    public void setAuctionTitle(String auctionTitle) {
        this.auctionTitle = auctionTitle;
    }
}
