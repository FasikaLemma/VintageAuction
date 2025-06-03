package com.auction.labProject.controller;

import com.auction.labProject.entity.PasswordReset;
import com.auction.labProject.entity.User;
import com.auction.labProject.repository.UserRepository;
import com.auction.labProject.config.JwtTokenUtil;
import com.auction.labProject.service.EmailService;
import com.auction.labProject.service.PasswordResetService;

import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

import org.springframework.data.redis.core.RedisOperations;
import org.springframework.data.redis.core.SessionCallback;


@RestController
@RequestMapping("/api/auth")
@CrossOrigin(
        origins = "http://localhost:5173",
        allowCredentials = "true",
        allowedHeaders = "*",
        methods = {RequestMethod.POST, RequestMethod.OPTIONS, RequestMethod.GET}
)
@Tag(name = "Authentication", description = "Endpoints for user authentication and token management")
public class AuthController {

    private final BCryptPasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    private final JwtTokenUtil jwtTokenUtil;
    private final RedisTemplate<String, Object> redisTemplate;
    private final PasswordResetService passwordResetService;  // Add this
    private final EmailService emailService;                  // Inject via constructor

    @Autowired  // Optional in newer Spring versions
    public AuthController(UserRepository userRepository,
                          BCryptPasswordEncoder passwordEncoder,
                          JwtTokenUtil jwtTokenUtil,
                          RedisTemplate<String, Object> redisTemplate,
                          PasswordResetService passwordResetService,
                          EmailService emailService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenUtil = jwtTokenUtil;
        this.redisTemplate = redisTemplate;
        this.passwordResetService = passwordResetService;  // Initialize here
        this.emailService = emailService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(
            @RequestBody Map<String, String> credentials,
            HttpServletResponse response) {

        if (!credentials.containsKey("identifier") || !credentials.containsKey("password")) {
            return ResponseEntity.badRequest().body(Map.of("error", "Username/email and password are required"));
        }

        String identifier = credentials.get("identifier").trim();
        String password = credentials.get("password").trim();

        Optional<User> optionalUser;

        // Simple regex to check if identifier is an email
        if (identifier.matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$")) {
            optionalUser = userRepository.findByEmail(identifier);
        } else {
            optionalUser = userRepository.findByUsername(identifier);
        }

        if (optionalUser.isPresent()) {
            User user = optionalUser.get();

            if (passwordEncoder.matches(password, user.getPasswordHash())) {
                String accessToken = jwtTokenUtil.generateAccessToken(user);
                String refreshToken = jwtTokenUtil.generateRefreshToken(user);

                // Save refresh token in DB
                userRepository.updateRefreshToken(
                        user.getId(),
                        refreshToken,
                        new Timestamp(System.currentTimeMillis() + jwtTokenUtil.getRefreshTokenExpiration())
                );

                addTokenCookie(response, "refresh_token", refreshToken,
                        (int)(jwtTokenUtil.getRefreshTokenExpiration() / 1000));

                Map<String, Object> responseBody = new HashMap<>();
                responseBody.put("success", true);
                responseBody.put("email", user.getEmail());
                responseBody.put("role", user.getRole());
                responseBody.put("accessToken", accessToken);

                return ResponseEntity.ok(responseBody);
            }
        }

        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("success", false, "error", "Invalid username/email or password"));
    }

    @PostMapping("/refresh-token")
    public ResponseEntity<?> refreshToken(
            @CookieValue(value = "refresh_token", required = false) String refreshToken,
            HttpServletResponse response) {

        // 1. Validate input
        if (refreshToken == null || refreshToken.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Refresh token cookie is missing"));
        }

        // 2. Check Redis cache
        String userId = (String) redisTemplate.opsForValue().get("refresh:" + refreshToken);
        User user;

        if (userId != null) {
            // Cache hit
            user = userRepository.findById(Integer.valueOf(userId)).orElse(null);
        } else {
            // Cache miss
            Optional<User> userOpt = userRepository.findByRefreshToken(refreshToken);
            if (userOpt.isPresent()) user = userOpt.get();
            else {
                user = null;
            }
        }

        // 3. Validate token
        if (user == null ||
                user.getRefreshTokenExpiry() == null ||
                user.getRefreshTokenExpiry().before(new Timestamp(System.currentTimeMillis()))) {

            redisTemplate.delete("refresh:" + refreshToken); // Cleanup if invalid
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Invalid or expired refresh token"));
        }

        // 4. Generate new tokens
        String newAccessToken = jwtTokenUtil.generateAccessToken(user);
        String newRefreshToken = jwtTokenUtil.generateRefreshToken(user);
        long refreshTTL = jwtTokenUtil.getRefreshTokenExpiration();

        // 5. Update Redis and DB
        try {
            // Redis transaction using SessionCallback
            redisTemplate.execute(new SessionCallback<Void>() {
                @Override
                @SuppressWarnings("unchecked")
                public Void execute(RedisOperations operations) {
                    operations.multi();
                    operations.delete("refresh:" + refreshToken);
                    operations.opsForValue().set(
                            "refresh:" + newRefreshToken,
                            user.getId(),
                            refreshTTL,
                            TimeUnit.MILLISECONDS
                    );
                    operations.exec();
                    return null;
                }
            });

            // Update DB refresh token and expiry
            userRepository.updateRefreshToken(
                    user.getId(),
                    newRefreshToken,
                    new Timestamp(System.currentTimeMillis() + refreshTTL)
            );
        } catch (Exception e) {
            e.printStackTrace(); // Log actual issue
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Token update failed: " + e.getMessage());
        }

        // 6. Set new refresh token as cookie
        addTokenCookie(response, "refresh_token", newRefreshToken, (int) (refreshTTL / 1000));
        response.setHeader("Cache-Control", "no-store, max-age=0");
        response.setHeader("Pragma", "no-cache");

        // 7. Send new access token
        return ResponseEntity.ok(Map.of(
                "success", true,
                "accessToken", newAccessToken
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logoutUser(
            @CookieValue(value = "refresh_token", required = false) String refreshToken,
            HttpServletResponse response) {

        if (refreshToken != null && !refreshToken.isEmpty()) {
            userRepository.findByRefreshToken(refreshToken).ifPresent(user -> {
                userRepository.clearRefreshToken(user.getId());
            });
        }

        clearCookie(response, "access_token");
        clearCookie(response, "refresh_token");

        return ResponseEntity.ok(Map.of("success", true, "message", "Logout successful"));
    }

    private void addTokenCookie(HttpServletResponse response, String name, String token, int maxAge) {
        Cookie cookie = new Cookie(name, token);
        cookie.setHttpOnly(true);
        cookie.setSecure(true);
        cookie.setPath("/");
        cookie.setMaxAge(maxAge);
        cookie.setAttribute("SameSite", "Strict");
        response.addCookie(cookie);
    }

    private void clearCookie(HttpServletResponse response, String name) {
        Cookie cookie = new Cookie(name, "");
        cookie.setHttpOnly(true);
        cookie.setSecure(true);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        cookie.setAttribute("SameSite", "Strict");
        response.addCookie(cookie);
    }


    @PostMapping("/request-reset")
    public ResponseEntity<Map<String, Object>> requestPasswordReset(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        Optional<User> optionalUser = userRepository.findByEmail(email);
        if (optionalUser.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    Map.of("success", false, "error", "User not found")
            );
        }


        User user = optionalUser.get();

        // Delete any existing reset tokens for the user (by email)
        passwordResetService.deleteByEmail(user.getEmail());

        String token = UUID.randomUUID().toString();
        LocalDateTime expiry = LocalDateTime.now().plusMinutes(30);

        // Save new reset token in password_resets table
        PasswordReset resetToken = new PasswordReset();
        resetToken.setEmail(user.getEmail());
        resetToken.setToken(token);
        resetToken.setExpiresAt(expiry);
        resetToken.setCreatedAt(Timestamp.valueOf(LocalDateTime.now()));
        passwordResetService.saveResetToken(resetToken);

        // Send reset link with token
        String resetLink = "http://localhost:5173/reset-password?token=" + token;
        emailService.sendResetEmail(user.getEmail(), resetLink);

        return ResponseEntity.ok(Map.of("success", true, "message", "Reset link sent to your email"));
    }


}
