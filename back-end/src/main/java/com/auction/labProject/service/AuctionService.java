package com.auction.labProject.service;

import com.auction.labProject.dto.AuctionDTO;
import com.auction.labProject.entity.Auction;
import com.auction.labProject.entity.Category;
import com.auction.labProject.repository.AuctionRepository;
import com.auction.labProject.repository.CategoryRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AuctionService {

    private final AuctionRepository auctionRepository;
    private final CategoryRepository categoryRepository;

    public AuctionService(AuctionRepository auctionRepository, CategoryRepository categoryRepository) {
        this.auctionRepository = auctionRepository;
        this.categoryRepository = categoryRepository;
    }

    public List<AuctionDTO> getAllActiveAuctions() {
        return auctionRepository.findAllActiveAuctions()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<AuctionDTO> getActiveAuctionsByCategory(String categoryName) {
        return auctionRepository.findActiveAuctionsByCategory(categoryName)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<AuctionDTO> getActiveAuctionsByCategoryId(Integer categoryId) {
        return auctionRepository.findActiveAuctionsByCategoryId(categoryId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public Optional<AuctionDTO> getAuctionById(Integer id) {
        return auctionRepository.findById(id)
                .map(this::convertToDTO);
    }

    public AuctionDTO saveAuction(AuctionDTO dto) {
        Auction auction = convertToEntity(dto);
        auction.setCreatedAt(LocalDateTime.now());
        Auction saved = auctionRepository.save(auction);
        return convertToDTO(saved);
    }

    public Optional<AuctionDTO> updateAuction(Integer id, AuctionDTO dto) {
        return auctionRepository.findById(id).map(existing -> {
            existing.setTitle(dto.getTitle());
            existing.setDescription(dto.getDescription());
            existing.setImage(dto.getImage());
            existing.setStartingPrice(dto.getStartingPrice());
            existing.setEndTime(dto.getEndTime());

            Category category = categoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new RuntimeException("Category not found"));
            existing.setCategory(category);

            Auction updated = auctionRepository.save(existing);
            return convertToDTO(updated);
        });
    }

    public void deleteAuction(Integer id) {
        auctionRepository.deleteById(id);
    }

    // === Mapping methods ===

    private AuctionDTO convertToDTO(Auction auction) {
        AuctionDTO dto = new AuctionDTO();
        dto.setId(auction.getId().longValue());
        dto.setTitle(auction.getTitle());
        dto.setDescription(auction.getDescription());
        dto.setImage(auction.getImage());
        dto.setStartingPrice(auction.getStartingPrice());
        dto.setEndTime(auction.getEndTime());
        dto.setCreatedAt(auction.getCreatedAt());
        dto.setCategoryId(auction.getCategory().getId());
        dto.setCategoryName(auction.getCategory().getName());
        return dto;
    }

    private Auction convertToEntity(AuctionDTO dto) {
        Auction auction = new Auction();
        if (dto.getId() != null) {
            auction.setId(dto.getId().intValue());
        }
        auction.setTitle(dto.getTitle());
        auction.setDescription(dto.getDescription());
        auction.setImage(dto.getImage());
        auction.setStartingPrice(dto.getStartingPrice());
        auction.setEndTime(dto.getEndTime());

        Category category = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));
        auction.setCategory(category);

        return auction;
    }

    public Map<String, Object> getAuctionEndTimeAndTimeLeft(Integer auctionId) {
        List<Object[]> results = auctionRepository.findAuctionTimeAndHighestBid(auctionId);

        if (results == null || results.isEmpty()) {
            throw new NoSuchElementException("Auction not found or incomplete data");
        }

        Object[] row = results.get(0);

        BigDecimal highestBid = (BigDecimal) row[0];
        Timestamp endTime = (Timestamp) row[1];

        long timeLeft = Math.max(0, endTime.toInstant().getEpochSecond() - Instant.now().getEpochSecond());

        Map<String, Object> data = new HashMap<>();
        data.put("end_time", endTime.toString());
        data.put("time_left", timeLeft);
        data.put("highest_bid", highestBid);

        return data;
    }

}
