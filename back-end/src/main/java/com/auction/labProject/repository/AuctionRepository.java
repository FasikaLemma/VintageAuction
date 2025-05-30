package com.auction.labProject.repository;

import com.auction.labProject.entity.Auction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface AuctionRepository extends JpaRepository<Auction, Integer> {

    // Find auctions by category name via category relationship
    List<Auction> findByCategory_Name(String categoryName);
    List<Auction> findByEndTimeBeforeAndProcessedFalse(LocalDateTime timestamp);

    // Find all active auctions (endTime in the future)
    @Query("SELECT a FROM Auction a WHERE a.endTime > CURRENT_TIMESTAMP ORDER BY a.endTime ASC")
    List<Auction> findAllActiveAuctions();

    // Find active auctions by category name, using correct path category.name
    @Query("SELECT a FROM Auction a WHERE a.endTime > CURRENT_TIMESTAMP AND a.category.name = :category ORDER BY a.endTime ASC")
    List<Auction> findActiveAuctionsByCategory(@Param("category") String category);

    @Query("SELECT a FROM Auction a WHERE a.endTime > CURRENT_TIMESTAMP AND a.category.id = :categoryId ORDER BY a.endTime ASC")
    List<Auction> findActiveAuctionsByCategoryId(@Param("categoryId") Integer categoryId);

    @Query(value = """
    SELECT 
        COALESCE(MAX(b.amount), a.starting_price) AS highest_bid,
        a.end_time
    FROM auctions a
    LEFT JOIN bids b ON a.id = b.auction_id
    WHERE a.id = :auctionId
    GROUP BY a.end_time, a.starting_price
""", nativeQuery = true)
    List<Object[]> findAuctionTimeAndHighestBid(Integer auctionId);

}
