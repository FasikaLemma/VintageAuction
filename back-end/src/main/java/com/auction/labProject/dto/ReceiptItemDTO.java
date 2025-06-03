package com.auction.labProject.dto;

public class ReceiptItemDTO {
    private Integer auctionId;
    private String auctionTitle;
    private double amount;

    public ReceiptItemDTO() {}

    public ReceiptItemDTO(Integer auctionId, String auctionTitle, double amount) {
        this.auctionId = auctionId;
        this.auctionTitle = auctionTitle;
        this.amount = amount;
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

    public double getAmount() {
        return amount;
    }

    public void setAmount(double amount) {
        this.amount = amount;
    }
}
