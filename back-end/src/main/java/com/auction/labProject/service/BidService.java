package com.auction.labProject.service;

import com.auction.labProject.entity.Auction;
import com.auction.labProject.entity.Bid;
import com.auction.labProject.entity.User;
import com.auction.labProject.repository.AuctionRepository;
import com.auction.labProject.repository.BidRepository;
import com.auction.labProject.repository.UserRepository;
import com.auction.labProject.websocket.AuctionWebSocketController;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;
import com.auction.labProject.dto.BidDTO;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class BidService {
    private final BidRepository bidRepository;
    private final UserRepository userRepository;
    private final AuctionRepository auctionRepository;

    private final AuctionWebSocketController auctionWebSocketController;

    public BidService(BidRepository bidRepository,
                      UserRepository userRepository,
                      AuctionRepository auctionRepository,
                      AuctionWebSocketController auctionWebSocketController) {
        this.bidRepository = bidRepository;
        this.userRepository = userRepository;
        this.auctionRepository = auctionRepository;
        this.auctionWebSocketController = auctionWebSocketController;
    }

    public List<Bid> getAllBids() {
        return bidRepository.findAll();
    }

    public Optional<Bid> getBidById(Integer id) {
        return bidRepository.findById(id);
    }

    public Bid saveBid(Bid bid) {
        return bidRepository.save(bid);
    }

    public void deleteBid(Integer id) {
        bidRepository.deleteById(id);
    }

//    public Optional<Bid> updateBid(Long id, Bid updatedBid) {
//        return bidRepository.findById(id).map(existingBid -> {
//            existingBid.setAmount(updatedBid.getAmount());
//            existingBid.setAuction(updatedBid.getAuction());
//            existingBid.setUser(updatedBid.getUser());
//            existingBid.setTransaction(updatedBid.getTransaction());
//            existingBid.setPaymentStatus(updatedBid.getPaymentStatus());
//            existingBid.setBidTime(updatedBid.getBidTime());
//            return bidRepository.save(existingBid);
//        });
//    }

    @Transactional
    public String placeBid(Integer auctionId, Integer userId, Double amount) {
        Optional<Auction> auctionOpt = auctionRepository.findById(auctionId);
        Optional<User> userOpt = userRepository.findById(userId);

        if (auctionOpt.isEmpty()) {
            throw new IllegalArgumentException("Auction not found");
        }

        if (userOpt.isEmpty()) {
            throw new IllegalArgumentException("User not found");
        }

        Auction auction = auctionOpt.get();
        User user = userOpt.get();

        if (auction.getEndTime() != null && auction.getEndTime().isBefore(LocalDateTime.now())) {
            throw new IllegalStateException("Cannot place bid. Auction has already ended.");
        }

        BigDecimal currentHighest = getHighestBidForAuction(auctionId);
        BigDecimal newBidAmount = BigDecimal.valueOf(amount);

        if (currentHighest != null && newBidAmount.compareTo(currentHighest) <= 0) {
            throw new IllegalArgumentException("Bid amount must be higher than the current highest bid.");
        }

        Bid newBid = new Bid();
        newBid.setAuction(auction);
        newBid.setUser(user);
        newBid.setAmount(newBidAmount);
        newBid.setBidTime(Timestamp.valueOf(LocalDateTime.now()));
        bidRepository.save(newBid);

        auctionWebSocketController.sendHighestBidUpdate(auctionId, newBidAmount);

        return "Bid placed successfully";
    }


    public BigDecimal getHighestBidForAuction(Integer auctionId) {
        return bidRepository.findHighestBidByAuctionId(auctionId);
    }

    public BidDTO convertToDTO(Bid bid) {
        BidDTO dto = new BidDTO();

        dto.setId(bid.getId());
        dto.setAmount(bid.getAmount());
        dto.setBidTime(bid.getBidTime().toLocalDateTime());
        dto.setAuctionId(bid.getAuction().getId());
        dto.setAuctionTitle(bid.getAuction().getTitle());
        dto.setUserId(bid.getUser().getId());
        dto.setTransactionId(bid.getTransaction() != null ? bid.getTransaction().getId() : null);
        dto.setPaymentStatus(bid.getPaymentStatus() != null ? bid.getPaymentStatus().name() : null);
        dto.setAuctionEndDate(bid.getAuction().getEndTime());

        Auction auction = bid.getAuction();
        boolean auctionEnded = auction.getEndTime() != null && auction.getEndTime().isBefore(LocalDateTime.now());

        Bid highestBid = bidRepository.findTopByAuctionIdOrderByAmountDesc(auction.getId());

        boolean userWon = auctionEnded && highestBid != null && highestBid.getUser().getId().equals(bid.getUser().getId());
        dto.setUserWon(userWon);

        return dto;
    }

    @Cacheable(value = "userBidSummaryCache", key = "#userId")
    public List<BidDTO> getBidsWithAuctionDetailsByUserId(Integer userId) {
        List<Bid> userBids = bidRepository.findByUserIdOrderByBidTimeDesc(userId);

        // Map to keep the highest bid per auction
        Map<Integer, Bid> highestBidsMap = new HashMap<>();

        for (Bid bid : userBids) {
            Integer auctionId = bid.getAuction().getId();
            if (!highestBidsMap.containsKey(auctionId) ||
                    bid.getAmount().compareTo(highestBidsMap.get(auctionId).getAmount()) > 0) {
                highestBidsMap.put(auctionId, bid);
            }
        }

        return highestBidsMap.values()
                .stream()
                .map(this::convertToDTO)
                .sorted((a, b) -> b.getBidTime().compareTo(a.getBidTime())) // sort by bid time desc
                .toList();
    }

}
