package com.auction.labProject.websocket;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@Controller
public class AuctionWebSocketController {

    private final SimpMessagingTemplate messagingTemplate;

    public AuctionWebSocketController(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    public void sendHighestBidUpdate(Integer auctionId, BigDecimal highestBid) {
        Map<String, Object> payload = new HashMap<>();
        System.out.println("Broadcasting bid: " + highestBid + " for auction " + auctionId);

        payload.put("auctionId", auctionId);
        payload.put("amount", highestBid);

        messagingTemplate.convertAndSend("/topic/auction/" + auctionId, payload);
    }
}
