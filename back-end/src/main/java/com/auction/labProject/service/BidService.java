package com.auction.labProject.service;

import com.auction.labProject.entity.Bid;
import com.auction.labProject.repository.BidRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class BidService {
    private final BidRepository bidRepository;

    public BidService(BidRepository bidRepository) {
        this.bidRepository = bidRepository;
    }

    public List<Bid> getAllBids() {
        return bidRepository.findAll();
    }

    public Optional<Bid> getBidById(Long id) {
        return bidRepository.findById(id);
    }

    public List<Bid> getBidsByAuction(Long auctionId) {
        return bidRepository.findByAuctionId(auctionId);
    }

    public List<Bid> getBidsByUser(Long userId) {
        return bidRepository.findByUserId(userId);
    }

    public Bid saveBid(Bid bid) {
        return bidRepository.save(bid);
    }

    public void deleteBid(Long id) {
        bidRepository.deleteById(id);
    }

    public Optional<Bid> updateBid(Long id, Bid updatedBid) {
        return bidRepository.findById(id).map(existingBid -> {
            existingBid.setAmount(updatedBid.getAmount());
            existingBid.setAuction(updatedBid.getAuction());
            existingBid.setUser(updatedBid.getUser());
            existingBid.setTransaction(updatedBid.getTransaction());
            existingBid.setPaymentStatus(updatedBid.getPaymentStatus());
            existingBid.setBidTime(updatedBid.getBidTime());
            return bidRepository.save(existingBid);
        });
    }
}
