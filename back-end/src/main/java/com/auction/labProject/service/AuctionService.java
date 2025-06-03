package com.auction.labProject.service;

import com.auction.labProject.dto.AuctionDTO;
import com.auction.labProject.entity.Auction;
import com.auction.labProject.entity.Category;
import com.auction.labProject.entity.WonAuction;
import com.auction.labProject.entity.enums.Role;
import com.auction.labProject.repository.AuctionRepository;
import com.auction.labProject.repository.CategoryRepository;
import com.auction.labProject.repository.UserRepository;
import com.auction.labProject.repository.WonAuctionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AuctionService {

    private final AuctionRepository auctionRepository;
    private final CategoryRepository categoryRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private WonAuctionRepository wonAuctionRepository;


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
        AuctionDTO savedDTO = convertToDTO(saved);

        String title = "New Auction Available";

        String adminMessage = "Auction \"" + saved.getTitle() + "\" has been successfully added.";

        String buyerInAppMessage = "A new auction \"" + saved.getTitle() + "\" is available. Don't miss it!";
        String buyerEmailSubject = "New Auction: " + saved.getTitle();
        String buyerEmailBody = "Hello,\n\nA new auction titled \"" + saved.getTitle() + "\" has been posted. "
                + "Check it out and place your bid before it ends!\n\n"
                + "Visit the auction platform to learn more.\n http://localhost:5173/";

        notifyAdminsInAppOnly(title, adminMessage);  // In-app only for admins

        notifyBuyersWithEmail(
                title,                  // In-app notification title
                buyerInAppMessage,      // In-app notification message
                buyerEmailSubject,      // Email subject
                buyerEmailBody          // Email body
        );

        return savedDTO;
    }

    public AuctionDTO saveAuctionWithImage(AuctionDTO dto, MultipartFile imageFile) throws IOException {
        if (imageFile != null && !imageFile.isEmpty()) {
            String uploadDir = System.getProperty("user.dir") + File.separator + "images" + File.separator;
            File dir = new File(uploadDir);
            if (!dir.exists() && !dir.mkdirs()) {
                throw new IOException("Failed to create image directory.");
            }

            String fileName = System.currentTimeMillis() + "_" + imageFile.getOriginalFilename();
            File destination = new File(uploadDir + fileName);
            Files.copy(imageFile.getInputStream(), destination.toPath());

            dto.setImage("/images/" + fileName); // Set image path relative to server
        }

        return saveAuction(dto); // delegate to existing save method
    }

    public AuctionDTO updateAuction(Integer id, AuctionDTO dto) {
        Auction existing = auctionRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Auction with ID " + id + " not found"));

        if (dto.getTitle() != null) {
            existing.setTitle(dto.getTitle());
        }

        if (dto.getDescription() != null) {
            existing.setDescription(dto.getDescription());
        }

        if (dto.getImage() != null) {
            existing.setImage(dto.getImage());
        }

        if (dto.getStartingPrice() != null) {
            existing.setStartingPrice(dto.getStartingPrice());
        }

        if (dto.getEndTime() != null) {
            // Reset processed to false only if the end time was changed
            if (!dto.getEndTime().isEqual(existing.getEndTime())) {
                existing.setEndTime(dto.getEndTime());
                existing.setProcessed(false);
            }
        }

        if (dto.getCategoryId() != null) {
            Category category = categoryRepository.findById(dto.getCategoryId())
                    .orElseThrow(() -> new NoSuchElementException("Category with ID " + dto.getCategoryId() + " not found"));
            existing.setCategory(category);
        }

        Auction updated = auctionRepository.save(existing);
        return convertToDTO(updated);
    }


    public void deleteAuction(Integer id) {
        Auction auction = auctionRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Auction with ID " + id + " not found."));

        // Check if the auction has been won and payment is not PAID
        Optional<WonAuction> wonAuctionOpt = wonAuctionRepository.findByAuctionId(id);
        if (wonAuctionOpt.isPresent()) {
            WonAuction wonAuction = wonAuctionOpt.get();
            if (!"PAID".equalsIgnoreCase(wonAuction.getPaymentStatus())) {
                throw new IllegalStateException("Cannot delete auction. Payment for the won auction is not completed.");
            }
        }

        auctionRepository.deleteById(id);

        String title = "Auction Deleted";
        String message = "Auction \"" + auction.getTitle() + "\" has been deleted.";

        notifyAdminsInAppOnly(title, message); // in-app only
    }




    public List<AuctionDTO> getAllAuctionsForAdmin() {
        return auctionRepository.findAll()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public AuctionDTO updateAuctionImage(Integer id, MultipartFile image) throws IOException {
        AuctionDTO auction = getAuctionById(id)
                .orElseThrow(() -> new NoSuchElementException("Auction with ID " + id + " not found"));

        if (image == null || image.isEmpty()) {
            throw new IOException("Invalid image file");
        }

        // Use absolute path based on user.dir to avoid relative path issues
        String uploadDir = System.getProperty("user.dir") + File.separator + "images" + File.separator;
        File uploadPath = new File(uploadDir);
        if (!uploadPath.exists() && !uploadPath.mkdirs()) {
            throw new IOException("Failed to create upload directory: " + uploadDir);
        }

        String fileName = System.currentTimeMillis() + "_" + image.getOriginalFilename();
        File destination = new File(uploadDir + fileName);
        image.transferTo(destination);

        // Save the relative path for client usage (e.g., "/images/filename.jpg")
        auction.setImage("/images/" + fileName);

        // Update the auction entity with new image path
        return updateAuction(id, auction);
    }




    // === Mapping methods ===

    private AuctionDTO convertToDTO(Auction auction) {
        AuctionDTO dto = new AuctionDTO();
        dto.setId((int) auction.getId().longValue());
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
            auction.setId(dto.getId());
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

    @Cacheable(value = "auctionDetails", key = "#auctionId")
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

    private void notifyAdmins(String title, String message) {
        userRepository.findByRole(com.auction.labProject.entity.enums.Role.ADMIN)
                .forEach(admin -> notificationService.createNotification(admin.getId(), title, message, null));
    }

    private void notifyBuyers(String title, String message) {
        userRepository.findByRole(com.auction.labProject.entity.enums.Role.BUYER)
                .forEach(buyer -> notificationService.createNotification(buyer.getId(), title, message, null));
    }

    // Optional: rename to make intent clearer
    private void notifyAdminsInAppOnly(String title, String message) {
        userRepository.findByRole(com.auction.labProject.entity.enums.Role.ADMIN)
                .forEach(admin -> notificationService.createNotification(admin.getId(), title, message, null));
    }

    private void notifyBuyersInAppOnly(String title, String message) {
        userRepository.findByRole(com.auction.labProject.entity.enums.Role.BUYER)
                .forEach(buyer -> notificationService.createNotification(buyer.getId(), title, message, null));
    }

    private void notifyBuyersWithEmail(String title, String message, String emailSubject, String emailBody) {
        userRepository.findByRole(Role.BUYER).forEach(buyer -> {
            notificationService.createNotification(buyer.getId(), title, message, null);
            if (buyer.getEmail() != null && !buyer.getEmail().isEmpty()) {
                System.out.println("Sending email to: " + buyer.getEmail());
                emailService.sendEmail(buyer.getEmail(), emailSubject, emailBody);
            }
        });
    }
}
