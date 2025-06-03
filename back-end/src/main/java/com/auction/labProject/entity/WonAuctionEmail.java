package com.auction.labProject.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "won_auction_emails")
public class WonAuctionEmail {

    @EmbeddedId
    private WonAuctionEmailId id;

    @Column(name = "email_sent")
    private boolean emailSent;

    public WonAuctionEmail() {}

    public WonAuctionEmail(WonAuctionEmailId id, boolean emailSent) {
        this.id = id;
        this.emailSent = emailSent;
    }

    // Getters and setters
    public WonAuctionEmailId getId() {
        return id;
    }

    public void setId(WonAuctionEmailId id) {
        this.id = id;
    }

    public boolean isEmailSent() {
        return emailSent;
    }

    public void setEmailSent(boolean emailSent) {
        this.emailSent = emailSent;
    }
}
