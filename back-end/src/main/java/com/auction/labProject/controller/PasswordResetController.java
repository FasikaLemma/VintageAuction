package com.auction.labProject.controller;

import com.auction.labProject.entity.PasswordReset;
import com.auction.labProject.entity.User;
import com.auction.labProject.repository.PasswordResetRepository;
import com.auction.labProject.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/password-resets")
public class PasswordResetController {

    private final UserRepository userRepository;
    private final PasswordResetRepository passwordResetRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public PasswordResetController(UserRepository userRepository,
                                   PasswordResetRepository passwordResetRepository) {
        this.userRepository = userRepository;
        this.passwordResetRepository = passwordResetRepository;
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> resetPassword(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String newPassword = request.get("newPassword");

        if (token == null || newPassword == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                    Map.of("success", false, "error", "Token and new password are required.")
            );
        }

        Optional<PasswordReset> optionalReset = passwordResetRepository.findByToken(token);

        if (optionalReset.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                    Map.of("success", false, "error", "Invalid token.")
            );
        }

        PasswordReset reset = optionalReset.get();

        if (reset.getExpiresAt() == null || reset.getExpiresAt().isBefore(LocalDateTime.now())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                    Map.of("success", false, "error", "Token has expired.")
            );
        }

        Optional<User> optionalUser = userRepository.findByEmail(reset.getEmail());
        if (optionalUser.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                    Map.of("success", false, "error", "User not found for this token.")
            );
        }

        User user = optionalUser.get();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        passwordResetRepository.delete(reset);

        return ResponseEntity.ok(
                Map.of("success", true, "message", "Password reset successfully.")
        );
    }

}
