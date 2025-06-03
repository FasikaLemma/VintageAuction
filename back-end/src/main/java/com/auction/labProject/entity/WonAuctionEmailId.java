package com.auction.labProject.entity;

import com.auction.labProject.entity.enums.Role;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;

import java.io.Serializable;
import java.util.Objects;

@Embeddable
public class WonAuctionEmailId implements Serializable {

    private Integer userId;
    private Integer auctionId;

    @Enumerated(EnumType.STRING)
    private Role recipientRole;

    public WonAuctionEmailId() {}

    public WonAuctionEmailId(Integer auctionId, Integer userId, Role recipientRole) {
        this.auctionId = auctionId;
        this.userId = userId;
        this.recipientRole = recipientRole;
    }

    // Getters and Setters
    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
    }

    public Integer getAuctionId() {
        return auctionId;
    }

    public void setAuctionId(Integer auctionId) {
        this.auctionId = auctionId;
    }

    public Role getRecipientRole() {
        return recipientRole;
    }

    public void setRecipientRole(Role recipientRole) {
        this.recipientRole = recipientRole;
    }

    // equals and hashCode including recipientRole
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof WonAuctionEmailId)) return false;
        WonAuctionEmailId that = (WonAuctionEmailId) o;
        return Objects.equals(userId, that.userId) &&
                Objects.equals(auctionId, that.auctionId) &&
                recipientRole == that.recipientRole;
    }

    @Override
    public int hashCode() {
        return Objects.hash(userId, auctionId, recipientRole);
    }
}
