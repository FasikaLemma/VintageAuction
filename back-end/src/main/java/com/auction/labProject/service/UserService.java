package com.auction.labProject.service;

import com.auction.labProject.entity.User;
import com.auction.labProject.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import com.auction.labProject.dto.UserDTO;
import com.auction.labProject.dto.RegisterDTO;
import com.auction.labProject.entity.enums.Role;
import org.springframework.web.multipart.MultipartFile;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.io.IOException;
import java.util.UUID;


import com.auction.labProject.config.SecurityConfig;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.sql.Timestamp;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, BCryptPasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public Optional<User> getUserById(Integer id) {  // Changed from Long to Integer
        return userRepository.findById(id);
    }

        public User saveUser(UserDTO userDTO) {
            User user = new User();
            user.setFirstName(userDTO.getFirstName());
            user.setLastName(userDTO.getLastName());
            user.setUsername(userDTO.getUsername());
            user.setEmail(userDTO.getEmail());
            user.setPhone(userDTO.getPhone());
            user.setDob(userDTO.getDob());
            user.setGender(userDTO.getGender());
            user.setAddress(userDTO.getAddress());
            user.setProfilePicture(userDTO.getProfilePicture());
            user.setRole(userDTO.getRole());
            user.setRefreshToken(userDTO.getRefreshToken());
            user.setRefreshTokenExpiry(userDTO.getRefreshTokenExpiry());

            // Check password is not null or empty
            if (userDTO.getPassword() == null || userDTO.getPassword().isEmpty()) {
                throw new IllegalArgumentException("Password cannot be null or empty");
            }

            String encodedPassword = passwordEncoder.encode(userDTO.getPassword());
            user.setPasswordHash(encodedPassword);

            return userRepository.save(user);
        }

    public void deleteUser(Integer id) {  // Changed from Long to Integer
        userRepository.deleteById(id);
    }

    public User registerUser(RegisterDTO dto) {
        User user = new User();
        user.setFirstName(dto.getFirstName());
        user.setLastName(dto.getLastName());
        user.setUsername(dto.getUsername());
        user.setEmail(dto.getEmail());

        // Encrypt and set passwordHash
        String hashedPassword = passwordEncoder.encode(dto.getPassword());
        user.setPasswordHash(hashedPassword);

        user.setPhone(dto.getPhone());
        user.setProfilePicture(dto.getProfilePicture());
        user.setDob(dto.getDob());
        user.setGender(dto.getGender());
        user.setAddress(dto.getAddress());

        // Set default role as BUYER (according to the entity default, or explicitly)
        user.setRole(Role.BUYER);

        // Set timestamp (optional)
        user.setCreatedAt(new Timestamp(System.currentTimeMillis()));

        return userRepository.save(user);
    }



    public Optional<User> updateUser(Integer id, User updatedUser) {  // Changed from Long to Integer
        return userRepository.findById(id).map(existingUser -> {
            // Update basic info
            existingUser.setFirstName(updatedUser.getFirstName());
            existingUser.setLastName(updatedUser.getLastName());
            existingUser.setUsername(updatedUser.getUsername());
            existingUser.setEmail(updatedUser.getEmail());
            existingUser.setPhone(updatedUser.getPhone());
            existingUser.setDob(updatedUser.getDob());
            existingUser.setGender(updatedUser.getGender());
            existingUser.setAddress(updatedUser.getAddress());
            existingUser.setProfilePicture(updatedUser.getProfilePicture());
            existingUser.setRole(updatedUser.getRole());

            // Only update password if provided
            if (updatedUser.getPasswordHash() != null && !updatedUser.getPasswordHash().isEmpty()) {
                existingUser.setPasswordHash(updatedUser.getPasswordHash());
            }

            // Refresh token fields
            if (updatedUser.getRefreshToken() != null) {
                existingUser.setRefreshToken(updatedUser.getRefreshToken());
            }
            if (updatedUser.getRefreshTokenExpiry() != null) {
                existingUser.setRefreshTokenExpiry(updatedUser.getRefreshTokenExpiry());
            }

            return userRepository.save(existingUser);
        });
    }

    // Additional methods for refresh token management
    public Optional<User> findByRefreshToken(String refreshToken) {
        return userRepository.findByRefreshToken(refreshToken);
    }

    public void updateRefreshToken(Integer userId, String refreshToken, Timestamp expiry) {
        userRepository.findById(userId).ifPresent(user -> {
            user.setRefreshToken(refreshToken);
            user.setRefreshTokenExpiry(expiry);
            userRepository.save(user);
        });
    }

    public void clearRefreshToken(Integer userId) {
        userRepository.findById(userId).ifPresent(user -> {
            user.setRefreshToken(null);
            user.setRefreshTokenExpiry(null);
            userRepository.save(user);
        });
    }

    public String saveProfilePicture(MultipartFile file) throws IOException {
        // Save file somewhere, return the path or filename
        String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path filepath = Paths.get("uploads").resolve(filename);
        Files.createDirectories(filepath.getParent());
        Files.copy(file.getInputStream(), filepath, StandardCopyOption.REPLACE_EXISTING);
        return filepath.toString();
    }

}