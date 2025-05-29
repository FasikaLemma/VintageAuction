package com.auction.labProject.repository;

import com.auction.labProject.entity.Auction;
import com.auction.labProject.entity.Bid;
import com.auction.labProject.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface BidRepository extends JpaRepository<Bid, Integer> {
    Optional<Bid> findTopByAuctionOrderByAmountDesc(Auction auction);
    List<Bid> findByAuction(Auction auction);
    List<Bid> findByUser(User user);

    @Query("SELECT MAX(b.amount) FROM Bid b WHERE b.auction.id = :auctionId")
    BigDecimal findHighestBidByAuctionId(@Param("auctionId") Integer auctionId);

    List<Bid> findByUserIdOrderByBidTimeDesc(Integer userId);

}

