package com.auction.labProject.controller;

import com.auction.labProject.dto.ApiResponse;
import com.auction.labProject.dto.AuctionDTO;
import com.auction.labProject.service.AuctionService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Optional;

@RestController
@RequestMapping(value = "/api/auctions", produces = MediaType.APPLICATION_JSON_VALUE)
public class AuctionController {

    private final AuctionService auctionService;

    public AuctionController(AuctionService auctionService) {
        this.auctionService = auctionService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<AuctionDTO>>> getActiveAuctions(
            @RequestParam(required = false) String category
    ) {
        List<AuctionDTO> auctions = (category != null && !category.trim().isEmpty())
                ? auctionService.getActiveAuctionsByCategory(category.trim())
                : auctionService.getAllActiveAuctions();

        return ResponseEntity.ok(
                new ApiResponse<>("success", "Auctions fetched successfully", auctions)
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AuctionDTO>> getAuctionById(@PathVariable Integer id) {
        Optional<AuctionDTO> auction = auctionService.getAuctionById(id);
        return auction.map(a -> ResponseEntity.ok(
                        new ApiResponse<>("success", "Auction found", a)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<AuctionDTO>> createAuction(@RequestBody AuctionDTO auctionDTO) {
        AuctionDTO saved = auctionService.saveAuction(auctionDTO);
        return ResponseEntity.ok(
                new ApiResponse<>("success", "Auction created successfully", saved)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteAuction(@PathVariable Integer id) {
        auctionService.deleteAuction(id);
        return ResponseEntity.ok(
                new ApiResponse<>("success", "Auction deleted successfully", null)
        );
    }

    @PatchMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<AuctionDTO>> updateAuction(@PathVariable Integer id, @RequestBody AuctionDTO auctionDTO) {
        Optional<AuctionDTO> updated = auctionService.updateAuction(id, auctionDTO);
        return updated.map(a -> ResponseEntity.ok(
                        new ApiResponse<>("success", "Auction updated successfully", a)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/category/{categoryId}")
    public ResponseEntity<ApiResponse<List<AuctionDTO>>> getAuctionsByCategoryId(
            @PathVariable Integer categoryId
    ) {
        List<AuctionDTO> auctions = auctionService.getActiveAuctionsByCategoryId(categoryId);
        return ResponseEntity.ok(
                new ApiResponse<>("success", "Auctions by category ID fetched successfully", auctions)
        );
    }

    @GetMapping("/{id}/time")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAuctionTimeInfo(@PathVariable Integer id) {
        try {
            Map<String, Object> timeInfo = auctionService.getAuctionEndTimeAndTimeLeft(id);
            return ResponseEntity.ok(new ApiResponse<>("success", "Auction time info fetched", timeInfo));
        } catch (NoSuchElementException e) {
            return ResponseEntity.status(404).body(new ApiResponse<>("error", e.getMessage(), null));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(new ApiResponse<>("error", "Failed to fetch auction info", null));
        }
    }
}
