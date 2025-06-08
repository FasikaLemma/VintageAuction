package com.auction.labProject.service;

import com.auction.labProject.dto.TransactionDTO;
import com.auction.labProject.entity.Auction;
import com.auction.labProject.entity.Transaction;
import com.auction.labProject.entity.User;
import com.auction.labProject.repository.*;
import jakarta.transaction.Transactional;
import okhttp3.*;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.io.IOException;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
@Service
public class ChapaPaymentService {

    private static final String CHAPA_API_URL = "https://api.chapa.co/v1/transaction/initialize";

    @Value("${chapa.api.key}")  // Inject your secret key from application.properties
    private String chapaSecretKey;
    private static final Logger logger = LoggerFactory.getLogger(ChapaPaymentService.class);

    private final OkHttpClient httpClient = new OkHttpClient();
    private final AuctionRepository auctionRepository;

    private final TransactionRepository transactionRepository;
    private final WonAuctionRepository wonAuctionRepository;
    private final BidRepository bidRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final EmailService emailService;

    public ChapaPaymentService(TransactionRepository transactionRepository,
                               WonAuctionRepository wonAuctionRepository,
                               BidRepository bidRepository,
                               UserRepository userRepository,  AuctionRepository auctionRepository, NotificationService notificationService,
                               EmailService emailService) {  // Inject here
        this.transactionRepository = transactionRepository;
        this.wonAuctionRepository = wonAuctionRepository;
        this.bidRepository = bidRepository;
        this.userRepository = userRepository;
        this.auctionRepository = auctionRepository;
        this.notificationService = notificationService; // Injected here
        this.emailService = emailService;
    }

    public String initializePayment(TransactionDTO dto) throws IOException {
        String txRef = "auction-" + UUID.randomUUID();
        dto.setTxRef(txRef);
        dto.setCreatedAt(LocalDateTime.now());

        // Get user by email
        String email = dto.getEmail();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
        Integer userId = user.getId();
        dto.setUserId(userId);

        // Fetch names from user entity instead of relying on DTO
        String firstName = user.getFirstName();
        String lastName = user.getLastName();

        if (firstName == null || lastName == null) {
            throw new RuntimeException("User must have a first name and last name.");
        }

        // Loop through auction IDs and create transactions
        for (Integer auctionId : dto.getAuctionIds()) {
            Auction auction = auctionRepository.findById(auctionId)
                    .orElseThrow(() -> new RuntimeException("Auction not found with ID: " + auctionId));

            Transaction transaction = new Transaction();
            transaction.setFirstName(firstName);
            transaction.setLastName(lastName);
            transaction.setTxRef(txRef); // same txRef for all
            transaction.setAmount(dto.getAmount());
            transaction.setEmail(email);
            transaction.setCurrency("ETB");
            transaction.setCreatedAt(Timestamp.valueOf(LocalDateTime.now()));
            transaction.setUser(user);
            transaction.setAuction(auction);

            transactionRepository.save(transaction);
        }

        // Format phone number
        String phoneNumber = user.getPhone();
        if (phoneNumber != null && !phoneNumber.isBlank()) {
            phoneNumber = phoneNumber.trim();
            if (phoneNumber.startsWith("0")) {
                phoneNumber = phoneNumber.substring(1);
            }
            if (!phoneNumber.startsWith("+251")) {
                phoneNumber = "+251" + phoneNumber;
            }
        } else {
            phoneNumber = ""; // fallback
        }

        // Prepare Chapa payload
        JSONObject paymentData = new JSONObject();
        paymentData.put("amount", dto.getAmount());
        paymentData.put("currency", "ETB");
        paymentData.put("email", email);
        paymentData.put("first_name", firstName);
        paymentData.put("last_name", lastName);
        paymentData.put("phone_number", phoneNumber);
        paymentData.put("tx_ref", txRef);
        paymentData.put("callback_url", "http://localhost:8081/api/payment/callback");
        paymentData.put("return_url", "http://localhost:5173/payment-verification?transaction_id=" + txRef);

        JSONObject customization = new JSONObject();
        customization.put("title", "Auction Payment");
        customization.put("description", "Paying for won auctions");
        paymentData.put("customization", customization);

        System.out.println("Chapa Payment Request Payload: " + paymentData.toString());

        RequestBody body = RequestBody.create(paymentData.toString(), MediaType.parse("application/json"));

        Request request = new Request.Builder()
                .url(CHAPA_API_URL)
                .post(body)
                .addHeader("Authorization", "Bearer " + chapaSecretKey)
                .addHeader("Content-Type", "application/json")
                .build();

        try (Response response = httpClient.newCall(request).execute()) {
            if (!response.isSuccessful()) {
                String errorBody = response.body() != null ? response.body().string() : "No response body";
                System.err.println("Chapa Error Response Body: " + errorBody);
                throw new IOException("Unexpected code " + response.code() + ": " + errorBody);
            }

            JSONObject responseJson = new JSONObject(response.body().string());
            if ("success".equalsIgnoreCase(responseJson.optString("status"))) {
                return responseJson.getJSONObject("data").getString("checkout_url");
            } else {
                throw new IOException("Failed to initialize Chapa payment: " + responseJson.optString("message"));
            }
        }
    }


    private JSONObject verifyTransaction(String txRef) throws IOException {
        String verifyUrl = "https://api.chapa.co/v1/transaction/verify/" + txRef;

        Request request = new Request.Builder()
                .url(verifyUrl)
                .get()
                .addHeader("Authorization", "Bearer " + chapaSecretKey)
                .build();

        try (Response response = httpClient.newCall(request).execute()) {
            if (!response.isSuccessful()) {
                String errorBody = response.body() != null ? response.body().string() : "No response body";
                throw new IOException("Chapa verification failed: " + errorBody);
            }

            String responseBody = response.body().string();
            JSONObject json = new JSONObject(responseBody);

            if (!"success".equalsIgnoreCase(json.optString("status"))) {
                throw new IOException("Chapa verification unsuccessful: " + json.optString("message"));
            }

            JSONObject data = json.optJSONObject("data");
            if (data == null || !"success".equalsIgnoreCase(data.optString("status"))) {
                throw new IOException("Transaction is not marked successful by Chapa");
            }

            return data;
        }
    }


    @Transactional
    public void verifyAndProcessTransaction(String txRef) throws IOException {
        JSONObject data = verifyTransaction(txRef); // Calls Chapa

        String email = data.optString("email", null);
        if (email == null) {
            throw new RuntimeException("Email is null in Chapa response. Cannot process transaction.");
        }
        String returnedTxRef = data.getString("tx_ref");

        Optional<User> userOptional = userRepository.findByEmail(email);
        if (userOptional.isEmpty()) {
            throw new RuntimeException("User not found with email: " + email);
        }

        User user = userOptional.get();
        Integer userId = user.getId();

        List<Integer> auctionIds = transactionRepository.findAuctionIdsByTxRefAndUserId(returnedTxRef, userId);
        if (auctionIds == null || auctionIds.isEmpty()) {
            throw new RuntimeException("No matching bids found for tx_ref: " + returnedTxRef);
        }

        boolean alreadyNotified = transactionRepository.existsByTxRefAndUserIdAndNotifiedTrue(returnedTxRef, userId);
        if (alreadyNotified) {
            logger.info("User has already been notified for transaction: " + returnedTxRef);
            return;
        }

        // Update DB payment status
        bidRepository.updatePaymentStatusToPaidByAuctionIdsAndUserId(auctionIds, userId);

        // Send in-app notification
        notificationService.createNotification(
                userId,
                "Payment Successful",
                "Your payment has been verified successfully. Click to view your receipt.",
                "/receipt?transaction_id=" + returnedTxRef
        );

        // Send email notification
        String subject = "Payment Receipt - Auction Platform";
        String receiptUrl = "http://localhost:5173/receipt?transaction_id=" + returnedTxRef;
        String emailBody = "Dear " + user.getFirstName() + ",\n\n"
                + "Your payment has been verified successfully.\n"
                + "You can download your payment receipt from the link below:\n\n"
                + receiptUrl + "\n\n"
                + "Thank you for using our auction platform.\n";

        emailService.sendEmail(user.getEmail(), subject, emailBody);
        transactionRepository.markNotifiedByTxRefAndUserId(returnedTxRef, userId);

    }
}