package com.auction.labProject.repository;

import com.auction.labProject.dto.WonAuctionDTO;
import com.auction.labProject.entity.WonAuction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WonAuctionRepository extends JpaRepository<WonAuction, Integer> {

    @Query("SELECT new com.auction.labProject.dto.WonAuctionDTO(" +
            "a.id, a.title, a.description, a.image, a.startingPrice, " +
            "a.endTime, c.name, b.paymentStatus, b.amount) " +  // <-- Removed .name here
            "FROM Auction a " +
            "JOIN a.category c " +
            "JOIN a.bids b " +
            "WHERE b.user.id = :userId AND b.amount = (" +
            "SELECT MAX(b2.amount) FROM Bid b2 WHERE b2.auction.id = a.id)")
    List<WonAuctionDTO> findWonAuctionsByUserId(@Param("userId") Integer userId);
}
