package com.auction.labProject.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import org.hibernate.annotations.Immutable;


@Entity
@Immutable
@Access(AccessType.FIELD)
@Table(name = "won_auctions")
public class WonAuction {

    @Id
    @Column(name = "auction_id")
    private Integer auctionId;

    private String title;
    private String description;
    private String image;

    @Column(name = "starting_price")
    private BigDecimal startingPrice;

    @Column(name = "end_time")
    private LocalDateTime endTime;

    @Column(name = "category_name")
    private String categoryName;

    @Column(name = "payment_status")
    private String paymentStatus;

    @Column(name = "winner_id")
    private Integer winnerId;

    @Column(name = "winning_bid")
    private BigDecimal winningBid;

    // Default constructor
    public WonAuction() {}
    // Default constructor

    // Getters and Setters

    public Integer getAuctionId() {
        return auctionId;
    }

    public void setAuctionId(Integer auctionId) {
        this.auctionId = auctionId;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }

    public BigDecimal getStartingPrice() {
        return startingPrice;
    }

    public void setStartingPrice(BigDecimal startingPrice) {
        this.startingPrice = startingPrice;
    }

    public LocalDateTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalDateTime endTime) {
        this.endTime = endTime;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public Integer getWinnerId() {
        return winnerId;
    }

    public void setWinnerId(Integer winnerId) {
        this.winnerId = winnerId;
    }

    public BigDecimal getWinningBid() {
        return winningBid;
    }

    public void setWinningBid(BigDecimal winningBid) {
        this.winningBid = winningBid;
    }
}
