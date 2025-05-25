package com.auction.labProject.controller;

import com.auction.labProject.entity.Bid;
import com.auction.labProject.service.BidService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping(value = "/api/bids", produces = MediaType.APPLICATION_JSON_VALUE)
public class BidController {
    private final BidService bidService;
    public BidController(BidService bidService) { this.bidService = bidService; }

    @GetMapping
    public List<Bid> getAllBids() {
        return bidService.getAllBids();
    }

    @GetMapping("/{id}")
    public Optional<Bid> getBidById(@PathVariable Long id) {
        return bidService.getBidById(id);
    }

    @GetMapping("/auction/{auctionId}")
    public List<Bid> getBidsByAuction(@PathVariable Long auctionId) {
        return bidService.getBidsByAuction(auctionId);
    }

    @GetMapping("/user/{userId}")
    public List<Bid> getBidsByUser(@PathVariable Long userId) {
        return bidService.getBidsByUser(userId);
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public Bid createBid(@RequestBody Bid bid) {
        return bidService.saveBid(bid);
    }

    @DeleteMapping("/{id}")
    public void deleteBid(@PathVariable Long id) {
        bidService.deleteBid(id);
    }

    @PatchMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE, produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Bid> updateBid(@PathVariable Long id, @RequestBody Bid bid) {
        Optional<Bid> updated = bidService.updateBid(id, bid);
        return updated.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
