package com.auction.labProject.repository;

import com.auction.labProject.entity.Auction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AuctionRepository extends JpaRepository<Auction, Long> {
    List<Auction> findByCategoryName(String categoryName);
}
