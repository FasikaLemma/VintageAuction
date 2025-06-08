package com.auction.labProject.service;

import com.auction.labProject.dto.WonAuctionDTO;
import com.auction.labProject.entity.User;
import com.auction.labProject.entity.WonAuction;
import com.auction.labProject.entity.WonAuctionEmail;
import com.auction.labProject.entity.WonAuctionEmailId;
import com.auction.labProject.entity.enums.Role;
import com.auction.labProject.repository.UserRepository;
import com.auction.labProject.repository.WonAuctionEmailRepository;
import com.auction.labProject.repository.WonAuctionRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class WonAuctionService {

    private final WonAuctionRepository wonAuctionRepository;
    private final WonAuctionEmailRepository wonAuctionEmailRepository;
    private final NotificationService notificationService;
    private final UserRepository userRepository;
    private final EmailService emailService;

    public WonAuctionService(WonAuctionRepository wonAuctionRepository,
                             WonAuctionEmailRepository wonAuctionEmailRepository,
                             NotificationService notificationService,
                             UserRepository userRepository,
                             EmailService emailService) {
        this.wonAuctionRepository = wonAuctionRepository;
        this.wonAuctionEmailRepository = wonAuctionEmailRepository;
        this.notificationService = notificationService;
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    public List<WonAuctionDTO> getWonAuctionsByUserId(Integer userId) {
        List<WonAuction> wonAuctions = wonAuctionRepository.findByWinnerId(userId);
        User winner = userRepository.findById(userId).orElse(null);

        List<User> admins = userRepository.findByRole(Role.ADMIN);

        // Notify admins via in-app notification and email
// Notify admins via in-app notification and email
        admins.forEach(admin -> {
            for (WonAuction wonAuction : wonAuctions) {
                // Create specific notification message with item details and user's full name
                String adminNotificationMessage = "Item \"" + wonAuction.getTitle() + "\" has been won by " +
                        winner.getFirstName() + " " + winner.getLastName();

                // Check if notification for this specific item already exists
                boolean notificationExists = notificationService.existsNotification(
                        admin.getId(),
                        "Item Won: " + wonAuction.getTitle(),
                        adminNotificationMessage
                );

                if (!notificationExists) {
                    notificationService.createNotification(
                            admin.getId(),
                            "Item Won: " + wonAuction.getTitle(),
                            adminNotificationMessage,
                            null
                    );
                }

                if (admin.getEmail() != null && !admin.getEmail().isEmpty() && winner != null) {
                    WonAuctionEmailId emailId = new WonAuctionEmailId(wonAuction.getAuctionId(), admin.getId(), Role.ADMIN);
                    Optional<WonAuctionEmail> emailRecordOpt = wonAuctionEmailRepository.findById(emailId);

                    boolean emailSent = emailRecordOpt.map(WonAuctionEmail::isEmailSent).orElse(false);
                    if (!emailSent) {
                        String subject = "Auction Item Won Notification: " + wonAuction.getTitle();
                        String body = "An auction item titled \"" + wonAuction.getTitle() + "\" has been won by "
                                + winner.getFirstName() + " " + winner.getLastName() + ".\n\n"
                                + "Please review the auction details for further action.";
                        emailService.sendEmail(admin.getEmail(), subject, body);

                        WonAuctionEmail emailRecord = emailRecordOpt.orElse(new WonAuctionEmail(emailId, false));
                        emailRecord.setEmailSent(true);
                        wonAuctionEmailRepository.save(emailRecord);
                    }
                }
            }
        });
        // In-app notifications for user — one per item, simple message with item title
        for (WonAuction wonAuction : wonAuctions) {
            String notificationMessage = "Congratulations! You have won the item: " + wonAuction.getTitle();
            // Check if notification already exists for this specific item
            boolean notificationExists = notificationService.existsNotification(
                    userId,
                    "Item Won: " + wonAuction.getTitle(),
                    notificationMessage
            );
            if (!notificationExists) {
                notificationService.createNotification(
                        userId,
                        "Item Won: " + wonAuction.getTitle(),
                        notificationMessage,
                        null
                );
            }
        }

        // Email for user — single email listing all won items and next steps
        if (winner != null && winner.getEmail() != null && !winner.getEmail().isEmpty()) {
            String titles = wonAuctions.stream()
                    .map(WonAuction::getTitle)
                    .collect(Collectors.joining(", "));

            String subject = "Congratulations! You won auction item(s)";
            String body = "Dear " + winner.getFirstName() + " " + winner.getLastName() + ",\n\n"
                    + "Congratulations! You have successfully won the following auction item(s): " + titles + ".\n\n"
                    + "To complete your purchase, please log in to your account, go to the dashboard, and proceed to the payment section.\n"
                    + "Once your payment is confirmed, the seller will be notified to arrange delivery or pickup.\n\n"
                    + "Thank you for participating in the auction!\n"
                    + "http://localhost:5173/";

            for (WonAuction wonAuction : wonAuctions) {
                WonAuctionEmailId emailId = new WonAuctionEmailId(wonAuction.getAuctionId(), userId, Role.BUYER);
                Optional<WonAuctionEmail> emailRecordOpt = wonAuctionEmailRepository.findById(emailId);

                boolean emailSent = emailRecordOpt.map(WonAuctionEmail::isEmailSent).orElse(false);
                if (!emailSent) {
                    emailService.sendEmail(winner.getEmail(), subject, body);

                    WonAuctionEmail emailRecord = emailRecordOpt.orElse(new WonAuctionEmail(emailId, false));
                    emailRecord.setEmailSent(true);
                    wonAuctionEmailRepository.save(emailRecord);
                }
            }
        }

        // Return DTOs for user, including email sent status
        return wonAuctions.stream()
                .map(wa -> {
                    WonAuctionEmailId emailId = new WonAuctionEmailId(wa.getAuctionId(), userId, Role.BUYER);
                    boolean emailSent = wonAuctionEmailRepository.findById(emailId)
                            .map(WonAuctionEmail::isEmailSent).orElse(false);

                    return new WonAuctionDTO(
                            wa.getAuctionId(),
                            wa.getTitle(),
                            wa.getDescription(),
                            wa.getImage(),
                            wa.getStartingPrice(),
                            wa.getEndTime(),
                            wa.getCategoryName(),
                            wa.getPaymentStatus(),
                            wa.getWinningBid(),
                            emailSent
                    );
                })
                .collect(Collectors.toList());
    }
}
