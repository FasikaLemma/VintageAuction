package com.auction.labProject.controller;

import com.auction.labProject.entity.User;
import com.auction.labProject.repository.UserRepository;
import com.auction.labProject.config.JwtTokenUtil;
import com.auction.labProject.dto.UserDTO;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.sql.Timestamp;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173",
        allowedHeaders = "*",
        allowCredentials = "true",
        methods = {RequestMethod.POST, RequestMethod.OPTIONS, RequestMethod.GET})
public class AuthController {

    private final BCryptPasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    private final JwtTokenUtil jwtTokenUtil;

    public AuthController(UserRepository userRepository,
                          BCryptPasswordEncoder passwordEncoder,
                          JwtTokenUtil jwtTokenUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenUtil = jwtTokenUtil;
    }

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody Map<String, String> credentials) {
        // Validate input
        if (!credentials.containsKey("email") || !credentials.containsKey("password")) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email and password are required"));
        }

        String email = credentials.get("email").trim();
        String password = credentials.get("password").trim();

        Optional<User> optionalUser = userRepository.findByEmail(email);
        Map<String, Object> response = new HashMap<>();

        if (optionalUser.isPresent()) {
            User user = optionalUser.get();

            if (passwordEncoder.matches(password, user.getPasswordHash())) {
                // Generate tokens
                String accessToken = jwtTokenUtil.generateAccessToken(user);
                String refreshToken = jwtTokenUtil.generateRefreshToken(user);

                // Save refresh token to DB
                userRepository.updateRefreshToken(
                        user.getId(),
                        refreshToken,
                        new Timestamp(System.currentTimeMillis() + jwtTokenUtil.getRefreshTokenExpiration())
                );

                // Prepare user data
                UserDTO userDTO = new UserDTO();
                userDTO.setId(user.getId());
                userDTO.setEmail(user.getEmail());
                userDTO.setUsername(user.getUsername());
                userDTO.setRole(user.getRole()); // Pass the enum directly


                // Prepare response
                response.put("success", true);
                response.put("access_token", accessToken);
                response.put("refresh_token", refreshToken);
                response.put("email", user.getEmail());
                response.put("role", user.getRole());


                return ResponseEntity.ok(response);
            }
        }

        // Authentication failed
        response.put("success", false);
        response.put("error", "Invalid email or password");
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
    }

    @PostMapping("/refresh-token")
    public ResponseEntity<?> refreshToken(@RequestBody Map<String, String> request) {
        String refreshToken = request.get("refresh_token");

        if (refreshToken == null || refreshToken.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Refresh token is required"));
        }

        Optional<User> userOpt = userRepository.findByRefreshToken(refreshToken);

        if (userOpt.isEmpty() ||
                userOpt.get().getRefreshTokenExpiry() == null ||
                userOpt.get().getRefreshTokenExpiry().before(new Timestamp(System.currentTimeMillis()))) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Invalid or expired refresh token"));
        }

        User user = userOpt.get();
        String newAccessToken = jwtTokenUtil.generateAccessToken(user);

        return ResponseEntity.ok(Map.of(
                "access_token", newAccessToken,
                "refresh_token", refreshToken
        ));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logoutUser(@RequestHeader("Authorization") String authHeader) {
        String token = authHeader.substring(7); // Remove "Bearer " prefix
        String email = jwtTokenUtil.getEmailFromToken(token);

        userRepository.findByEmail(email).ifPresent(user -> {
            userRepository.clearRefreshToken(user.getId());
        });

        return ResponseEntity.ok(Map.of("success", true, "message", "Logout successful"));
    }

    @RequestMapping(value = "/**", method = RequestMethod.OPTIONS)
    public ResponseEntity<?> options() {
        return ResponseEntity.ok().build();
    }
}