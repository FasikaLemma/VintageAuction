package com.auction.labProject.controller;

import com.auction.labProject.config.JwtTokenUtil;
import com.auction.labProject.dto.RegisterDTO;
import com.auction.labProject.dto.UserDTO;
import com.auction.labProject.entity.User;
import com.auction.labProject.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.HttpHeaders;

import java.io.IOException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
@Tag(name = "User Controller", description = "API endpoints for managing users")
public class UserController {
    private final UserService userService;
    private final JwtTokenUtil jwtTokenUtil;

    public UserController(UserService userService, JwtTokenUtil jwtTokenUtil) {
        this.userService = userService;
        this.jwtTokenUtil = jwtTokenUtil;
    }


    @GetMapping
    @Operation(summary = "Get all users", description = "Retrieves a list of all users in the system")
    @ApiResponse(responseCode = "200", description = "Successfully retrieved list of users")
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

//    @GetMapping("/{id}")
//    @Operation(summary = "Get user by ID", description = "Retrieves a specific user by their ID")
//    @ApiResponses({
//            @ApiResponse(responseCode = "200", description = "User found"),
//            @ApiResponse(responseCode = "404", description = "User not found")
//    })
    public Optional<User> getUserById(
            @Parameter(description = "ID of the user to retrieve", example = "1")
            @PathVariable Integer id) {
        return userService.getUserById(id);
    }

    @PostMapping
    @Operation(summary = "Create a new user", description = "Creates a new user account")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "User created successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid input")
    })
    public ResponseEntity<UserDTO> createUser(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "User data to create")
            @RequestBody UserDTO userDTO) {
        User createdUser = userService.saveUser(userDTO);
        UserDTO responseDTO = mapToDTO(createdUser);
        return new ResponseEntity<>(responseDTO, HttpStatus.CREATED);
    }

    private UserDTO mapToDTO(User user) {
        UserDTO dto = new UserDTO();
        dto.setId(user.getId());
        dto.setFirstName(user.getFirstName());
        dto.setLastName(user.getLastName());
        dto.setUsername(user.getUsername());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setDob(user.getDob());
        dto.setGender(user.getGender());
        dto.setAddress(user.getAddress());
        dto.setProfilePicture(user.getProfilePicture());
        dto.setRole(user.getRole());
        dto.setRefreshToken(user.getRefreshToken());
        dto.setRefreshTokenExpiry(user.getRefreshTokenExpiry());
        return dto;
    }

    @PostMapping(value = "/register", consumes = {"multipart/form-data"})
    @Operation(summary = "Register a new user", description = "Public endpoint to register a user account")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "User registered successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid input or duplicate user"),
            @ApiResponse(responseCode = "500", description = "Internal server error while processing profile picture")
    })
    public ResponseEntity<Map<String, Object>> registerUser(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "User registration data")
            @ModelAttribute RegisterDTO registerDTO) {

        Map<String, Object> response = new HashMap<>();

        try {
            // The service handles saving the profile picture internally using registerDTO.getProfilePicture()
            User registeredUser = userService.registerUser(registerDTO);
            UserDTO responseDTO = mapToDTO(registeredUser);

            response.put("status", "success");
            response.put("data", responseDTO);
            return new ResponseEntity<>(response, HttpStatus.CREATED);

        } catch (IllegalArgumentException e) {
            response.put("status", "error");
            response.put("message", e.getMessage());
            return new ResponseEntity<>(response, HttpStatus.BAD_REQUEST);

        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", "An unexpected error occurred.");
            return new ResponseEntity<>(response, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }


    @DeleteMapping("/delete-account")
    @Operation(summary = "Delete authenticated user's account", description = "Deletes the account of the currently authenticated user using JWT token")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Account deleted successfully"),
            @ApiResponse(responseCode = "401", description = "Unauthorized or token invalid"),
            @ApiResponse(responseCode = "404", description = "User not found")
    })
    public ResponseEntity<Map<String, Object>> deleteOwnAccount(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authHeader) {

        Map<String, Object> response = new HashMap<>();

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return unauthorizedResponse("Missing or invalid Authorization header");
        }

        String token = authHeader.substring(7);

        if (!jwtTokenUtil.validateToken(token)) {
            return unauthorizedResponse("Invalid or expired token");
        }

        Integer userId = jwtTokenUtil.extractUserId(token);
        if (userId == null) {
            return unauthorizedResponse("User ID not found in token");
        }

        Optional<User> userOpt = userService.getUserById(userId);
        if (userOpt.isEmpty()) {
            response.put("status", "error");
            response.put("message", "User not found or already deleted");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }

        try {
            userService.deleteUser(userId);
            response.put("status", "success");
            response.put("message", "Account deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", "Failed to delete account: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PatchMapping(value = "/profile")
    @Operation(summary = "Update user profile", description = "Update profile info including profile picture using JWT token")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Profile updated successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid input"),
            @ApiResponse(responseCode = "401", description = "Unauthorized"),
            @ApiResponse(responseCode = "404", description = "User not found"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<?> updateProfile(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authHeader,
            @RequestParam(value = "username", required = false) String username,
            @RequestParam(value = "first_name", required = false) String firstName,
            @RequestParam(value = "last_name", required = false) String lastName,
            @RequestParam(value = "phone", required = false) String phone,
            @RequestParam(value = "address", required = false) String address,
            @RequestPart(value = "profile_picture", required = false) String profilePicture) throws IOException {

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return new ResponseEntity<>(
                    new com.auction.labProject.dto.ApiResponse("error", "Missing or invalid Authorization header", null),
                    HttpStatus.UNAUTHORIZED
            );
        }

        String token = authHeader.substring(7);
        if (!jwtTokenUtil.validateToken(token)) {
            return new ResponseEntity<>(
                    new com.auction.labProject.dto.ApiResponse("error", "Invalid or expired token", null),
                    HttpStatus.UNAUTHORIZED
            );
        }

        Integer userId = jwtTokenUtil.extractUserId(token);
        if (userId == null) {
            return new ResponseEntity<>(
                    new com.auction.labProject.dto.ApiResponse("error", "User ID not found in token", null),
                    HttpStatus.UNAUTHORIZED
            );
        }

        Optional<User> userOpt = userService.getUserById(userId);
        if (userOpt.isEmpty()) {
            return new ResponseEntity<>(
                    new com.auction.labProject.dto.ApiResponse("error", "User not found", null),
                    HttpStatus.NOT_FOUND
            );
        }

        User updatedUser = userService.updateProfile(userOpt.get(), username, firstName, lastName, phone, address, profilePicture);


        return ResponseEntity.ok(Map.of(
                "status", "success",
                "message", "Profile updated successfully"

        ));
    }


    @GetMapping("/profile")
    @Operation(summary = "Get current user profile", description = "Get logged-in user profile using JWT token")
    public ResponseEntity<?> getProfile(@RequestHeader(HttpHeaders.AUTHORIZATION) String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return unauthorizedResponse("Missing or invalid Authorization header");
        }

        String token = authHeader.substring(7);

        if (!jwtTokenUtil.validateToken(token)) {
            return unauthorizedResponse("Invalid or expired token");
        }

        Integer userId;
        try {
            userId = jwtTokenUtil.extractUserId(token);
            if (userId == null) {
                return unauthorizedResponse("User ID not found in token");
            }
        } catch (Exception e) {
            return unauthorizedResponse("Invalid token: " + e.getMessage());
        }

        Optional<User> userOpt = userService.getUserById(userId);

        if (userOpt.isPresent()) {
            User user = userOpt.get();

            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");

            Map<String, Object> userData = new HashMap<>();
            userData.put("username", user.getUsername());
            userData.put("first_name", user.getFirstName());
            userData.put("last_name", user.getLastName());
            userData.put("email", user.getEmail());
            userData.put("phone", user.getPhone());
            userData.put("address", user.getAddress());
            userData.put("profile_picture", user.getProfilePicture());

            response.put("user", userData);

            return ResponseEntity.ok(response);
        } else {
            Map<String, Object> error = new HashMap<>();
            error.put("status", "error");

         error.put("message", "User not found");
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
        }
    }

    private ResponseEntity<Map<String, Object>> unauthorizedResponse(String message) {
        Map<String, Object> error = new HashMap<>();
        error.put("status", "error");
        error.put("message", message);
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
    }

    @PatchMapping("/change-password")
    @Operation(summary = "Change password", description = "Authenticated user can change password by providing current and new password")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Password successfully updated"),
            @ApiResponse(responseCode = "400", description = "Invalid input or password mismatch"),
            @ApiResponse(responseCode = "401", description = "Unauthorized"),
            @ApiResponse(responseCode = "404", description = "User not found")
    })
    public ResponseEntity<Map<String, Object>> changePassword(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authHeader,
            @RequestBody Map<String, String> passwordPayload) {

        Map<String, Object> response = new HashMap<>();

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return unauthorizedResponse("Missing or invalid Authorization header");
        }

        String token = authHeader.substring(7);

        if (!jwtTokenUtil.validateToken(token)) {
            return unauthorizedResponse("Invalid or expired token");
        }

        Integer userId = jwtTokenUtil.extractUserId(token);
        if (userId == null) {
            return unauthorizedResponse("User ID not found in token");
        }

        String currentPassword = passwordPayload.get("current_password");
        String newPassword = passwordPayload.get("new_password");

        if (currentPassword == null || newPassword == null) {
            response.put("status", "error");
            response.put("message", "Current and new passwords must be provided");
            return ResponseEntity.badRequest().body(response);
        }

        try {
            boolean changed = userService.changePassword(userId, currentPassword, newPassword);
            if (changed) {
                response.put("status", "success");
                response.put("message", "Password successfully updated");
                return ResponseEntity.ok(response);
            } else {
                response.put("status", "error");
                response.put("message", "Current password is incorrect");
                return ResponseEntity.badRequest().body(response);
            }
        } catch (Exception e) {
            response.put("status", "error");
            response.put("message", "Password update failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PatchMapping(value = "/profile/picture", consumes = {"multipart/form-data"})
    @Operation(summary = "Update profile picture", description = "Authenticated user can update their profile picture using JWT token")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Profile picture updated successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid input"),
            @ApiResponse(responseCode = "401", description = "Unauthorized"),
            @ApiResponse(responseCode = "404", description = "User not found"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<?> updateProfilePicture(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authHeader,
            @RequestPart("profile_picture") MultipartFile profilePicture) throws IOException {

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return unauthorizedResponse("Missing or invalid Authorization header");
        }

        String token = authHeader.substring(7);

        if (!jwtTokenUtil.validateToken(token)) {
            return unauthorizedResponse("Invalid or expired token");
        }

        Integer userId = jwtTokenUtil.extractUserId(token);
        if (userId == null) {
            return unauthorizedResponse("User ID not found in token");
        }

        Optional<User> userOpt = userService.getUserById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("status", "error", "message", "User not found"));
        }

        User updatedUser = userService.updateProfilePicture(userOpt.get().getId(), profilePicture);

        return ResponseEntity.ok(Map.of(
                "status", "success",
                "message", "Profile picture updated successfully",
                "profile_picture", updatedUser.getProfilePicture()
        ));
    }





}