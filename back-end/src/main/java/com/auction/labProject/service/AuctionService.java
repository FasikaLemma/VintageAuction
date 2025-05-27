package com.auction.labProject.service;

import com.auction.labProject.entity.Auction;
import com.auction.labProject.repository.AuctionRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class AuctionService {
    private final AuctionRepository auctionRepository;

    public AuctionService(AuctionRepository auctionRepository) {
        this.auctionRepository = auctionRepository;
    }


    public List<Auction> getAllActiveAuctions() {
        return auctionRepository.findAllActiveAuctions();
    }


    public List<Auction> getActiveAuctionsByCategory(String categoryName) {
        return auctionRepository.findActiveAuctionsByCategory(categoryName);
    }

    public Optional<Auction> getAuctionById(Integer id) {
        return auctionRepository.findById(id);
    }

    // (Deprecated if you're using active auctions only)
    public List<Auction> getAuctionsByCategory(String categoryName) {
        return auctionRepository.findByCategoryName(categoryName);
    }

    public Auction saveAuction(Auction auction) {
        return auctionRepository.save(auction);
    }

    public void deleteAuction(Integer id) {
        auctionRepository.deleteById(id);
    }

    public Optional<Auction> update(Integer id, Auction auction) {
        return auctionRepository.findById(id)
                .map(existingAuction -> {
                    existingAuction.setTitle(auction.getTitle());
                    existingAuction.setDescription(auction.getDescription());
                    existingAuction.setImage(auction.getImage());
                    existingAuction.setStartingPrice(auction.getStartingPrice());
                    existingAuction.setEndTime(auction.getEndTime());
                    existingAuction.setCategoryName(auction.getCategoryName());
                    existingAuction.setCreatedAt(auction.getCreatedAt());
                    return auctionRepository.save(existingAuction);
                });
    }
}
