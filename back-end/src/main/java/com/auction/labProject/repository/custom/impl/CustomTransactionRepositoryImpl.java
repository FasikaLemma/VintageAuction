package com.auction.labProject.repository.custom.impl;

import com.auction.labProject.dto.ReceiptItemDTO;
import com.auction.labProject.dto.ReceiptResponse;
import com.auction.labProject.repository.custom.CustomTransactionRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class CustomTransactionRepositoryImpl implements CustomTransactionRepository {

    private final EntityManager entityManager;

    public CustomTransactionRepositoryImpl(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    @Override
    public ReceiptResponse getReceiptDetailsByTxRef(String txRef) {
        String summarySql = """
            SELECT 
                t.tx_ref,
                SUM(t.amount) AS total_amount,
                MAX(t.currency) AS currency,
                MAX(t.created_at) AS transaction_date,
                u.first_name,
                u.last_name,
                u.email
            FROM transactions t
            JOIN users u ON u.id = t.user_id
            WHERE t.tx_ref = :txRef
            GROUP BY t.tx_ref, u.first_name, u.last_name, u.email
        """;

        Query summaryQuery = entityManager.createNativeQuery(summarySql);
        summaryQuery.setParameter("txRef", txRef);
        List<Object[]> summaryResults = summaryQuery.getResultList();

        if (summaryResults.isEmpty()) {
            return null;
        }

        Object[] row = summaryResults.get(0);
        ReceiptResponse receipt = new ReceiptResponse(
                (String) row[0],
                ((Number) row[1]).doubleValue(),
                (String) row[2],
                row[3].toString(),
                (String) row[4],
                (String) row[5],
                (String) row[6]
        );

        String itemsSql = """
            SELECT a.id, a.title, t.amount
            FROM transactions t
            JOIN auctions a ON a.id = t.auction_id
            WHERE t.tx_ref = :txRef
        """;

        Query itemsQuery = entityManager.createNativeQuery(itemsSql);
        itemsQuery.setParameter("txRef", txRef);

        List<Object[]> itemRows = itemsQuery.getResultList();
        for (Object[] item : itemRows) {
            receipt.addItem(new ReceiptItemDTO(
                    ((Number) item[0]).intValue(),
                    (String) item[1],
                    ((Number) item[2]).doubleValue()
            ));
        }

        return receipt;
    }
}
