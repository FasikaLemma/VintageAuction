package com.auction.labProject.repository;

import com.auction.labProject.entity.Auction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface AuctionRepository extends JpaRepository<Auction, Integer> {
    List<Auction> findByCategoryName(String categoryName);

    @Query("SELECT a FROM Auction a WHERE a.endTime > CURRENT_TIMESTAMP ORDER BY a.endTime ASC")
    List<Auction> findAllActiveAuctions();

    @Query("SELECT a FROM Auction a WHERE a.endTime > CURRENT_TIMESTAMP AND a.categoryName = :category ORDER BY a.endTime ASC")
    List<Auction> findActiveAuctionsByCategory(String category);
}
