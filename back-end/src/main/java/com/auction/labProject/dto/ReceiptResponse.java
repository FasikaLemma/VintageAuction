package com.auction.labProject.dto;

import java.util.ArrayList;
import java.util.List;

public class ReceiptResponse {
    private String txRef;
    private double totalTransactionAmount;
    private String currency;
    private String transactionDate;
    private String firstName;
    private String lastName;
    private String email;
    private List<ReceiptItemDTO> items = new ArrayList<>();

    public ReceiptResponse() {}

    public ReceiptResponse(String txRef, double totalTransactionAmount, String currency,
                           String transactionDate, String firstName, String lastName, String email) {
        this.txRef = txRef;
        this.totalTransactionAmount = totalTransactionAmount;
        this.currency = currency;
        this.transactionDate = transactionDate;
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
    }

    public String getTxRef() { return txRef; }
    public void setTxRef(String txRef) { this.txRef = txRef; }

    public double getTotalTransactionAmount() { return totalTransactionAmount; }
    public void setTotalTransactionAmount(double totalTransactionAmount) { this.totalTransactionAmount = totalTransactionAmount; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public String getTransactionDate() { return transactionDate; }
    public void setTransactionDate(String transactionDate) { this.transactionDate = transactionDate; }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public List<ReceiptItemDTO> getItems() { return items; }
    public void setItems(List<ReceiptItemDTO> items) { this.items = items; }

    public void addItem(ReceiptItemDTO item) {
        this.items.add(item);
    }
}
