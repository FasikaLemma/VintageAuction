package com.auction.labProject.controller;

import com.auction.labProject.dto.ApiResponse;
import com.auction.labProject.dto.BidDTO;
import com.auction.labProject.dto.PlaceBidDTO;
import com.auction.labProject.entity.Bid;
import com.auction.labProject.service.BidService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.*;
import com.auction.labProject.entity.User;
import com.auction.labProject.repository.UserRepository;
import com.auction.labProject.config.JwtTokenUtil;

@RestController
@RequestMapping(value = "/api/bids", produces = MediaType.APPLICATION_JSON_VALUE)
public class BidController {
    private final JwtTokenUtil jwtTokenUtil;

    private final BidService bidService;

    public BidController(BidService bidService, JwtTokenUtil jwtTokenUtil) {
        this.bidService = bidService;
        this.jwtTokenUtil = jwtTokenUtil;
    }

    @GetMapping
    public List<Bid> getAllBids() {
        return bidService.getAllBids();
    }

    @GetMapping("/{id}")
    public Optional<Bid> getBidById(@PathVariable Integer id) {
        return bidService.getBidById(id);
    }
//
//    @GetMapping("/auction/{auctionId}")
//    public List<Bid> getBidsByAuction(@PathVariable Integer auctionId) {
//        return bidService.getBidsByAuction(auctionId);
//    }
//
//    @GetMapping("/user/{userId}")
//    public List<Bid> getBidsByUser(@PathVariable Integer userId) {
//        return bidService.getBidsByUser(userId);
//    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public Bid createBid(@RequestBody Bid bid) {
        return bidService.saveBid(bid);
    }

    @DeleteMapping("/{id}")
    public void deleteBid(@PathVariable Integer id) {
        bidService.deleteBid(id);
    }

//    @PatchMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
//    public ResponseEntity<Bid> updateBid(@PathVariable Integer id, @RequestBody Bid bid) {
//        Optional<Bid> updated = bidService.updateBid(id, bid);
//        return updated.map(ResponseEntity::ok)
//                .orElseGet(() -> ResponseEntity.notFound().build());
//    }


    @PostMapping("/place")
    public ResponseEntity<Map<String, String>> placeBid(
            @RequestBody PlaceBidDTO bidDTO,
            @RequestHeader("Authorization") String authHeader) {

        Map<String, String> response = new HashMap<>();

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            response.put("status", "error");
            response.put("message", "Authorization header missing or invalid");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }

        String token = authHeader.substring(7); // Remove "Bearer "
        Integer userId;

        try {
            userId = jwtTokenUtil.extractUserId(token);
        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", "Invalid or expired token");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }

        if (bidDTO.getAuctionId() == null || bidDTO.getAmount() == null) {
            response.put("status", "error");
            response.put("message", "Missing required fields");
            return ResponseEntity.badRequest().body(response);
        }

        try {
            String msg = bidService.placeBid(bidDTO.getAuctionId(), userId, bidDTO.getAmount());
            response.put("status", "success");
            response.put("message", msg);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", "Failed to place bid: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
    @GetMapping("/highest/{auctionId}")
    public ResponseEntity<Map<String, Object>> getHighestBid(@PathVariable Integer auctionId) {
        Map<String, Object> response = new HashMap<>();

        try {
            BigDecimal highestBid = bidService.getHighestBidForAuction(auctionId);
            response.put("status", "success");
            response.put("highest_bid", highestBid != null ? highestBid : BigDecimal.ZERO);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", "Failed to fetch highest bid: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/user")
    public ResponseEntity<?> getBidsByCurrentUser(@RequestHeader("Authorization") String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>(
                            "error",
                            "Authorization header missing or invalid",
                            null
                    ));
        }

        String token = authHeader.substring(7); // remove "Bearer "
        Integer userId;
        try {
            userId = jwtTokenUtil.extractUserId(token);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new ApiResponse<>(
                            "error",
                            "Invalid or expired token",
                            null
                    ));
        }

        try {
            List<BidDTO> userBids = bidService.getBidsWithAuctionDetailsByUserId(userId);
            if (userBids.isEmpty()) {
                return ResponseEntity.status(HttpStatus.OK)
                        .body(new ApiResponse<>(
                                "success",
                                "No bids found.",
                                List.of()
                        ));
            } else {
                return ResponseEntity.ok(
                        new ApiResponse<>(
                                "success",
                                "Bids retrieved successfully",
                                userBids
                        )
                );
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponse<>(
                            "error",
                            "Failed to fetch bids: " + e.getMessage(),
                            null
                    ));
        }
    }

}
