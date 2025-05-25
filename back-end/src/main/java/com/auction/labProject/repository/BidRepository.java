package com.auction.labProject.repository;

import com.auction.labProject.entity.Bid;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BidRepository extends JpaRepository<Bid, Long> {
    List<Bid> findByAuctionId(Long auctionId);
    List<Bid> findByUserId(Long userId);
}