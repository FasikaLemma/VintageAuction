package com.auction.labProject.repository;

import com.auction.labProject.entity.Auction;
import com.auction.labProject.entity.Bid;
import com.auction.labProject.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface BidRepository extends JpaRepository<Bid, Integer> {

    Optional<Bid> findTopByAuctionOrderByAmountDesc(Auction auction);
    List<Bid> findByAuction(Auction auction);
    List<Bid> findByUser(User user);
    Optional<Bid> findByAuctionIdAndAmount(Integer auctionId, BigDecimal amount);

    @Query("SELECT MAX(b.amount) FROM Bid b WHERE b.auction.id = :auctionId")
    BigDecimal findHighestBidByAuctionId(@Param("auctionId") Integer auctionId);

    List<Bid> findByUserIdOrderByBidTimeDesc(Integer userId);

    Bid findTopByAuctionIdOrderByAmountDesc(Integer auctionId);
    @Modifying
    @Query("UPDATE Bid b SET b.paymentStatus = 'PAID' WHERE b.auction.id IN :auctionIds AND b.user.id = :userId")
    void updatePaymentStatusToPaidByAuctionIdsAndUserId(@Param("auctionIds") List<Integer> auctionIds, @Param("userId") Integer userId);


    @Modifying
    @Transactional
    @Query("UPDATE Bid b SET b.paymentStatus = 'Paid' WHERE b.auction.id IN :auctionIds")
    int updatePaymentStatusToPaidByAuctionIds(@Param("auctionIds") List<Integer> auctionIds);

}
