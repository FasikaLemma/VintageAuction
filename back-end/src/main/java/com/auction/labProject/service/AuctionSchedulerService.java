package com.auction.labProject.service;

import com.auction.labProject.entity.Auction;
import com.auction.labProject.entity.Bid;
import com.auction.labProject.entity.enums.PaymentStatus;
import com.auction.labProject.repository.AuctionRepository;
import com.auction.labProject.repository.BidRepository;
import jakarta.transaction.Transactional;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class AuctionSchedulerService {

    private final AuctionRepository auctionRepository;
    private final BidRepository bidRepository;

    public AuctionSchedulerService(AuctionRepository auctionRepository, BidRepository bidRepository) {
        this.auctionRepository = auctionRepository;
        this.bidRepository = bidRepository;
    }

    @Scheduled(fixedRate = 60_000)
    @Transactional
    public void processEndedAuctions() {
        LocalDateTime now = LocalDateTime.now();
        System.out.println("Scheduler running at " + now);

        var endedAuctions = auctionRepository.findByEndTimeBeforeAndProcessedFalse(now);
        System.out.println("Ended auctions found: " + endedAuctions.size());

        for (Auction auction : endedAuctions) {
            System.out.println("Processing auction ID: " + auction.getId());
            BigDecimal highestAmount = bidRepository.findHighestBidByAuctionId(auction.getId());
            System.out.println("Highest bid amount: " + highestAmount);

            if (highestAmount != null) {
                Optional<Bid> highestBid = bidRepository.findByAuctionIdAndAmount(auction.getId(), highestAmount);
                if (highestBid.isPresent()) {
                    Bid bid = highestBid.get();
                    System.out.println("Highest bid found: ID " + bid.getId() + ", payment status: " + bid.getPaymentStatus());
                    if (bid.getPaymentStatus() == null) {
                        bid.setPaymentStatus(PaymentStatus.PENDING);
                        bidRepository.save(bid);
                        System.out.println("Payment status set to PENDING for bid ID " + bid.getId());
                    } else {
                        System.out.println("Payment status already set, skipping");
                    }
                } else {
                    System.out.println("No highest bid found for amount");
                }
            } else {
                System.out.println("No bids found for auction");
            }

            auction.setProcessed(true);
            auctionRepository.save(auction);
            System.out.println("Auction marked as processed");
        }
    }

}
