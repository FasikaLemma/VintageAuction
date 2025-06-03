package com.auction.labProject.repository;

import com.auction.labProject.entity.WonAuctionEmail;
import com.auction.labProject.entity.WonAuctionEmailId;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WonAuctionEmailRepository extends JpaRepository<WonAuctionEmail, WonAuctionEmailId> {
    boolean existsById(WonAuctionEmailId id);
}
