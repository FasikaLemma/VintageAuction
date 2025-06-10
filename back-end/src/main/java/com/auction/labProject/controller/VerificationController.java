package com.auction.labProject.controller;

import com.auction.labProject.repository.UserRepository;
import com.auction.labProject.service.EmailService;
import com.auction.labProject.service.VerificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/verification")
public class VerificationController {

    private final VerificationService verificationService;
    private final EmailService emailService;
    private final UserRepository userRepository;

    public VerificationController(
            VerificationService verificationService,
            EmailService emailService,
            UserRepository userRepository
    ) {
        this.verificationService = verificationService;
        this.emailService = emailService;
        this.userRepository = userRepository;
    }


    @PostMapping("/send-code")
    public ResponseEntity<String> sendCode(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");

        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body("Email is required.");
        }

        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.badRequest().body("Email is already registered.");
        }

        try {
            String code = verificationService.generateAndStoreCode(email);
            emailService.sendVerificationCode(email, code);
            return ResponseEntity.ok("Verification code sent to " + email);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(429).body(e.getMessage()); // 429 Too Many Requests
        }
    }


    @PostMapping("/verify")
    public ResponseEntity<String> verifyCode(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        String code = payload.get("code");

        if (email == null || code == null) {
            return ResponseEntity.badRequest().body("Email and code are required.");
        }

        boolean success = verificationService.verifyCode(email, code);

        if (success) {
            return ResponseEntity.ok("Email verified");
        } else {
            return ResponseEntity.badRequest().body("Invalid or expired code");
        }
    }
}
