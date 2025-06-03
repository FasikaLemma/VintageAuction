package com.auction.labProject.controller;

import com.auction.labProject.dto.NotificationDTO;
import com.auction.labProject.repository.NotificationRepository;
import com.auction.labProject.service.NotificationService;
import com.auction.labProject.config.JwtTokenUtil;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpServletRequest;
import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final NotificationRepository notificationRepository;
    private final JwtTokenUtil jwtTokenUtil;

    public NotificationController(NotificationService notificationService,
                                  NotificationRepository notificationRepository,
                                  JwtTokenUtil jwtTokenUtil) {
        this.notificationService = notificationService;
        this.notificationRepository = notificationRepository;
        this.jwtTokenUtil = jwtTokenUtil;
    }

    // Get notifications for the authenticated user by extracting userId from JWT token
    @GetMapping
    public ResponseEntity<?> getUserNotifications(HttpServletRequest request) {
        try {
            // Extract Authorization header
            String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.status(401).body("Missing or invalid Authorization header");
            }

            // Extract token
            String token = authHeader.substring(7);

            // Validate token
            if (!jwtTokenUtil.validateToken(token)) {
                return ResponseEntity.status(401).body("Invalid or expired token");
            }

            // Extract userId from token
            Integer userId = jwtTokenUtil.extractUserId(token);
            if (userId == null) {
                return ResponseEntity.status(401).body("User ID not found in token");
            }

            // Fetch notifications for userId
            List<NotificationDTO> notifications = notificationService.getNotificationsByUserId(userId);
            return ResponseEntity.ok(notifications);

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error fetching notifications: " + e.getMessage());
        }
    }

    // Mark notification as read remains the same
    @PatchMapping("/mark-as-read/{notificationId}")
    public ResponseEntity<String> markNotificationAsRead(@PathVariable Integer notificationId) {
        return notificationRepository.findById(notificationId)
                .map(notification -> {
                    notification.setIsRead(true);
                    notificationRepository.save(notification);
                    return ResponseEntity.ok("Notification marked as read");
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
