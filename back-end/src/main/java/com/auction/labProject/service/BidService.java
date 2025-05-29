package com.auction.labProject.service;

import com.auction.labProject.entity.Auction;
import com.auction.labProject.entity.Bid;
import com.auction.labProject.entity.User;
import com.auction.labProject.repository.AuctionRepository;
import com.auction.labProject.repository.BidRepository;
import com.auction.labProject.repository.UserRepository;
import org.springframework.stereotype.Service;
import jakarta.transaction.Transactional;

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

    public BidService(BidRepository bidRepository, UserRepository userRepository, AuctionRepository auctionRepository) {
        this.bidRepository = bidRepository;
        this.userRepository = userRepository;
        this.auctionRepository = auctionRepository;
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

        Bid newBid = new Bid();
        newBid.setAuction(auction);
        newBid.setUser(user);
        newBid.setAmount(BigDecimal.valueOf(amount));
        newBid.setBidTime(Timestamp.valueOf(LocalDateTime.now()));

        bidRepository.save(newBid);

        return "Bid placed successfully";
    }

    public BigDecimal getHighestBidForAuction(Integer auctionId) {
        return bidRepository.findHighestBidByAuctionId(auctionId);
    }
    public List<Map<String, Object>> getBidsWithAuctionDetailsByUserId(Integer userId) {
        List<Bid> bids = bidRepository.findByUserIdOrderByBidTimeDesc(userId);

        return bids.stream().map(bid -> {
            Map<String, Object> bidMap = new HashMap<>();
            bidMap.put("id", bid.getId());
            bidMap.put("title", bid.getAuction().getTitle());
            bidMap.put("description", bid.getAuction().getDescription());
            bidMap.put("amount", bid.getAmount().doubleValue());
            bidMap.put("bid_time", bid.getBidTime());
            bidMap.put("payment_status", bid.getPaymentStatus());
            return bidMap;
        }).toList();
    }


}
