package com.auction.labProject.service;

import com.auction.labProject.dto.WonAuctionDTO;
import com.auction.labProject.repository.WonAuctionRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class WonAuctionService {

    private final WonAuctionRepository wonAuctionRepository;

    public WonAuctionService(WonAuctionRepository wonAuctionRepository) {
        this.wonAuctionRepository = wonAuctionRepository;
    }

    public List<WonAuctionDTO> getWonAuctionsByUserId(Integer userId) {
        return wonAuctionRepository.findWonAuctionsByUserId(userId);
    }
}
