package com.auction.labProject.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class WonAuctionDTO {

    private Integer auctionId;
    private String title;
    private String description;
    private String image;
    private BigDecimal startingPrice;
    private LocalDateTime endTime;
    private String categoryName;
    private String paymentStatus;
    private BigDecimal winningBid;
    private boolean emailSent;

    public WonAuctionDTO(Integer auctionId, String title, String description, String image,
                         BigDecimal startingPrice, LocalDateTime endTime, String categoryName,
                         String paymentStatus, BigDecimal winningBid, boolean emailSent) {
        this.auctionId = auctionId;
        this.title = title;
        this.description = description;
        this.image = image;
        this.startingPrice = startingPrice;
        this.endTime = endTime;
        this.categoryName = categoryName;
        this.paymentStatus = paymentStatus;
        this.winningBid = winningBid;
        this.emailSent = emailSent;

    }

    // Getters
    public Integer getAuctionId() {
        return auctionId;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public String getImage() {
        return image;
    }

    public BigDecimal getStartingPrice() {
        return startingPrice;
    }

    public LocalDateTime getEndTime() {
        return endTime;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public BigDecimal getWinningBid() {
        return winningBid;
    }

    public boolean isEmailSent() {
        return emailSent;
    }


    // Setters
    public void setAuctionId(Integer auctionId) {
        this.auctionId = auctionId;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public void setImage(String image) {
        this.image = image;
    }

    public void setStartingPrice(BigDecimal startingPrice) {
        this.startingPrice = startingPrice;
    }

    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public void setWinningBid(BigDecimal winningBid) {
        this.winningBid = winningBid;
    }

    public void setEmailSent(boolean emailSent) {
        this.emailSent = emailSent;
    }
}
