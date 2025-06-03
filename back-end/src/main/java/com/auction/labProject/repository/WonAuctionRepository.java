package com.auction.labProject.repository;

import com.auction.labProject.entity.WonAuction;
import org.springframework.data.jpa.repository.JpaRepository;

import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
public interface WonAuctionRepository extends JpaRepository<WonAuction, Integer> {

    List<WonAuction> findByWinnerId(Integer userId);
    Optional<WonAuction> findByAuctionId(Integer auctionId);
}
