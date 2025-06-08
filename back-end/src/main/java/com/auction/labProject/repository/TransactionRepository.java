package com.auction.labProject.repository;

import com.auction.labProject.entity.Transaction;
import com.auction.labProject.repository.custom.CustomTransactionRepository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TransactionRepository extends JpaRepository<Transaction, Long>, CustomTransactionRepository {

    Optional<Transaction> findByTxRef(String txRef);

    @Query("SELECT t.auction.id FROM Transaction t WHERE t.txRef = :txRef AND t.user.id = :userId")
    List<Integer> findAuctionIdsByTxRefAndUserId(@Param("txRef") String txRef, @Param("userId") Integer userId);

    boolean existsByTxRefAndUserIdAndNotifiedTrue(String txRef, Integer userId);

    @Modifying
    @Query("UPDATE Transaction t SET t.notified = true WHERE t.txRef = :txRef AND t.user.id = :userId")
    void markNotifiedByTxRefAndUserId(@Param("txRef") String txRef, @Param("userId") Integer userId);

}
