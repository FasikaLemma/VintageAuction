package com.auction.labProject.controller;

import com.auction.labProject.config.JwtTokenUtil;
import com.auction.labProject.dto.ApiResponse;
import com.auction.labProject.dto.AuctionDTO;
import com.auction.labProject.dto.WonAuctionDTO;
import com.auction.labProject.service.AuctionService;
import com.auction.labProject.service.WonAuctionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpHeaders;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.Optional;

@RestController
@RequestMapping(value = "/api/auctions", produces = MediaType.APPLICATION_JSON_VALUE)
public class AuctionController {

    private final AuctionService auctionService;
    private final WonAuctionService wonAuctionService;
    private final JwtTokenUtil jwtTokenUtil;

    public AuctionController(AuctionService auctionService, WonAuctionService wonAuctionService, JwtTokenUtil jwtTokenUtil) {
        this.auctionService = auctionService;
        this.wonAuctionService = wonAuctionService;
        this.jwtTokenUtil = jwtTokenUtil;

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

    @GetMapping("/all")
    public ResponseEntity
            <ApiResponse<List<AuctionDTO>>>
    getAllAuctionsForAdmin() {
        List<AuctionDTO> auctions = auctionService.getAllAuctionsForAdmin();
        return ResponseEntity.ok(
                new ApiResponse<>("success", "Auctions fetched successfully", auctions)
        );    }


    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<AuctionDTO>> createAuctionWithImage(
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("startingPrice") String startingPriceStr,
            @RequestParam("endTime") String endTimeStr,
            @RequestParam("categoryId") Integer categoryId,
            @RequestParam(value = "image", required = false) MultipartFile image
    ) throws Exception {

        BigDecimal startingPrice = new BigDecimal(startingPriceStr);
        LocalDateTime endTime = LocalDateTime.parse(endTimeStr);

        AuctionDTO auctionDTO = new AuctionDTO();
        auctionDTO.setTitle(title);
        auctionDTO.setDescription(description);
        auctionDTO.setStartingPrice(startingPrice);
        auctionDTO.setEndTime(endTime);
        auctionDTO.setCategoryId(categoryId);

        AuctionDTO saved = auctionService.saveAuctionWithImage(auctionDTO, image);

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

    @GetMapping("/won")
    public ResponseEntity<ApiResponse<List<WonAuctionDTO>>> getWonAuctionsByUserId(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authHeader
    ) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>("error", "Missing or invalid Authorization header", null));
        }

        String token = authHeader.substring(7); // Strip "Bearer "
        if (!jwtTokenUtil.validateToken(token)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>("error", "Invalid or expired token", null));
        }

        Integer userId = jwtTokenUtil.extractUserId(token);
        if (userId == null || userId <= 0) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>("error", "User ID not found in token", null));
        }

        List<WonAuctionDTO> wonAuctions = wonAuctionService.getWonAuctionsByUserId(userId);

        if (wonAuctions.isEmpty()) {
            return ResponseEntity.ok(
                    new ApiResponse<>("success", "No won auctions found.", wonAuctions)
            );
        }

        return ResponseEntity.ok(
                new ApiResponse<>("success", "Won auctions retrieved successfully.", wonAuctions)
        );
    }

    @PatchMapping(value = "/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<AuctionDTO>> updateAuctionImage(
            @PathVariable Integer id,
            @RequestParam("image") MultipartFile image
    ) throws IOException {
        AuctionDTO updatedAuction = auctionService.updateAuctionImage(id, image);
        return ResponseEntity.ok(
                new ApiResponse<>("success", "Auction image updated successfully", updatedAuction)
        );
    }

    @PatchMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ApiResponse<AuctionDTO>> updateAuction(
            @PathVariable Integer id,
            @RequestBody AuctionDTO auctionDTO
    ) {
        AuctionDTO updated = auctionService.updateAuction(id, auctionDTO);
        return ResponseEntity.ok(
                new ApiResponse<>("success", "Auction updated successfully", updated)
        );
    }


}
