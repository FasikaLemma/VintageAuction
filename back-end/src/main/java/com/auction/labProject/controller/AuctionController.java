package com.auction.labProject.controller;

import com.auction.labProject.dto.ApiResponse;
import com.auction.labProject.entity.Auction;
import com.auction.labProject.service.AuctionService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping(value = "/api/auctions", produces = MediaType.APPLICATION_JSON_VALUE)
public class AuctionController {

    private final AuctionService auctionService;

    public AuctionController(AuctionService auctionService) {
        this.auctionService = auctionService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Auction>>> getActiveAuctions(
            @RequestParam(required = false) String category
    ) {
        List<Auction> auctions = (category != null && !category.trim().isEmpty())
                ? auctionService.getActiveAuctionsByCategory(category.trim())
                : auctionService.getAllActiveAuctions();

        return ResponseEntity.ok(
                new ApiResponse<>("success", "Auctions fetched successfully", auctions)
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Auction>> getAuctionById(@PathVariable Integer id) {
        Optional<Auction> auction = auctionService.getAuctionById(id);
        return auction.map(a -> ResponseEntity.ok(
                        new ApiResponse<>("success", "Auction found", a)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<Auction>> createAuction(@RequestBody Auction auction) {
        Auction saved = auctionService.saveAuction(auction);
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
    public ResponseEntity<ApiResponse<Auction>> updateAuction(@PathVariable Integer id, @RequestBody Auction auction) {
        Optional<Auction> updated = auctionService.update(id, auction);
        return updated.map(a -> ResponseEntity.ok(
                        new ApiResponse<>("success", "Auction updated successfully", a)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
