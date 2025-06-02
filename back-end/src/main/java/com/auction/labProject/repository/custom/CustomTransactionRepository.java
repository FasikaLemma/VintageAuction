package com.auction.labProject.repository.custom;

import com.auction.labProject.dto.ReceiptResponse;

public interface CustomTransactionRepository {
    ReceiptResponse getReceiptDetailsByTxRef(String txRef);
}
