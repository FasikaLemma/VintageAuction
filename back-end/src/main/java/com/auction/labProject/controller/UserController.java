package com.auction.labProject.controller;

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

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    @Operation(summary = "Get all users", description = "Retrieves a list of all users in the system")
    @ApiResponse(responseCode = "200", description = "Successfully retrieved list of users")
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get user by ID", description = "Retrieves a specific user by their ID")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "User found"),
            @ApiResponse(responseCode = "404", description = "User not found")
    })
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
            @ApiResponse(responseCode = "400", description = "Invalid input or duplicate user")
    })
    public ResponseEntity<Map<String, Object>> registerUser(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "User registration data")
            @ModelAttribute RegisterDTO registerDTO,
            @RequestPart(required = false) MultipartFile profilePicture) {

        if (profilePicture != null && !profilePicture.isEmpty()) {
            try {
                String picturePath = userService.saveProfilePicture(profilePicture);
                registerDTO.setProfilePicture(picturePath);
            } catch (IOException e) {
                throw new RuntimeException(e);
            }
        }

        User registeredUser = userService.registerUser(registerDTO);
        UserDTO responseDTO = mapToDTO(registeredUser);

        Map<String, Object> response = new HashMap<>();
        response.put("status", "success");
        response.put("data", responseDTO);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }


    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a user", description = "Deletes a user account by ID")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "User deleted successfully"),
            @ApiResponse(responseCode = "404", description = "User not found")
    })
    public void deleteUser(
            @Parameter(description = "ID of the user to delete", example = "1")
            @PathVariable Integer id) {
        userService.deleteUser(id);
    }

    @PatchMapping("/{id}")
    @Operation(summary = "Update user details", description = "Partially updates a user's information")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "User updated successfully"),
            @ApiResponse(responseCode = "404", description = "User not found")
    })
    public Optional<User> updateUser(
            @Parameter(description = "ID of the user to update", example = "1")
            @PathVariable Integer id,
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "Partial user data for update")
            @RequestBody User updatedUser) {
        return userService.updateUser(id, updatedUser);
    }
}