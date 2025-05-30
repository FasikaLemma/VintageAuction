package com.auction.labProject.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class TransactionDTO {
    private Long id;
    private Integer userId;
    private Integer auctionId;
    private String firstName;
    private String lastName;
    private String txRef;
    private BigDecimal amount;
    private String email;
    private String currency;
    private LocalDateTime createdAt;
    // TransactionDTO.java
    private List<Integer> auctionIds;  // instead of a single auctionId

    // Getter and Setter
    public List<Integer> getAuctionIds() {
        return auctionIds;
    }

    public void setAuctionIds(List<Integer> auctionIds) {
        this.auctionIds = auctionIds;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Integer getUserId() { return userId; }
    public void setUserId(Integer userId) { this.userId = userId; }

    public Integer getAuctionId() { return auctionId; }
    public void setAuctionId(Integer auctionId) { this.auctionId = auctionId; }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public String getTxRef() { return txRef; }
    public void setTxRef(String txRef) { this.txRef = txRef; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
