package com.auction.labProject.service;

import com.auction.labProject.dto.WonAuctionDTO;
import com.auction.labProject.entity.WonAuction;
import com.auction.labProject.repository.WonAuctionRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class WonAuctionService {

    private final WonAuctionRepository wonAuctionRepository;

    public WonAuctionService(WonAuctionRepository wonAuctionRepository) {
        this.wonAuctionRepository = wonAuctionRepository;
    }

    public List<WonAuctionDTO> getWonAuctionsByUserId(Integer userId) {
        List<WonAuction> wonAuctions = wonAuctionRepository.findByWinnerId(userId);
        return wonAuctions.stream()
                .map(wa -> new WonAuctionDTO(
                        wa.getAuctionId(),
                        wa.getTitle(),
                        wa.getDescription(),
                        wa.getImage(),
                        wa.getStartingPrice(),
                        wa.getEndTime(),
                        wa.getCategoryName(),
                        wa.getPaymentStatus(),
                        wa.getWinningBid()
                ))
                .collect(Collectors.toList());
    }
}
