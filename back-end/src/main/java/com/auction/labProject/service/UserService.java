package com.auction.labProject.service;

import com.auction.labProject.dto.RegisterDTO;
import com.auction.labProject.dto.UserDTO;
import com.auction.labProject.entity.User;
import com.auction.labProject.entity.enums.Role;
import com.auction.labProject.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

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

    public Optional<User> getUserById(Integer id) {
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

        if (userDTO.getPassword() == null || userDTO.getPassword().isEmpty()) {
            throw new IllegalArgumentException("Password cannot be null or empty");
        }

        String encodedPassword = passwordEncoder.encode(userDTO.getPassword());
        user.setPasswordHash(encodedPassword);

        return userRepository.save(user);
    }

    public void deleteUser(Integer id) {
        userRepository.deleteById(id);
    }

    public User registerUser(RegisterDTO dto) {
        User user = new User();
        user.setFirstName(dto.getFirstName());
        user.setLastName(dto.getLastName());
        user.setUsername(dto.getUsername());
        user.setEmail(dto.getEmail());
        user.setPhone(dto.getPhone());
        user.setDob(dto.getDob());
        user.setGender(dto.getGender());
        user.setAddress(dto.getAddress());

        String hashedPassword = passwordEncoder.encode(dto.getPassword());
        user.setPasswordHash(hashedPassword);

        if (dto.getProfilePicture() != null && !dto.getProfilePicture().isEmpty()) {
            try {
                String filePath = saveProfilePicture(dto.getProfilePicture());
                user.setProfilePicture(filePath);
            } catch (IOException e) {
                throw new RuntimeException("Failed to save profile picture", e);
            }
        }

        user.setRole(Role.BUYER);
        user.setCreatedAt(new Timestamp(System.currentTimeMillis()));

        return userRepository.save(user);
    }

    public User updateProfile(User user, String username, String firstName, String lastName, String phone, String address, MultipartFile profilePicture) throws IOException {
        if (username != null) user.setUsername(username);
        if (firstName != null) user.setFirstName(firstName);
        if (lastName != null) user.setLastName(lastName);
        if (phone != null) user.setPhone(phone);
        if (address != null) user.setAddress(address);

        if (profilePicture != null && !profilePicture.isEmpty()) {
            String extension = StringUtils.getFilenameExtension(profilePicture.getOriginalFilename());
            if (extension == null || !List.of("jpg", "jpeg", "png", "gif").contains(extension.toLowerCase())) {
                throw new IllegalArgumentException("Invalid file type");
            }

            Path uploadDir = Paths.get("uploads");
            if (!Files.exists(uploadDir)) {
                Files.createDirectories(uploadDir);
            }

            // Delete old file if exists
            if (user.getProfilePicture() != null) {
                Path oldPath = Paths.get("uploads", Paths.get(user.getProfilePicture()).getFileName().toString());
                if (Files.exists(oldPath)) {
                    Files.delete(oldPath);
                }
            }

            String fileName = "profile_" + user.getId() + "_" + System.currentTimeMillis() + "." + extension;
            Path filePath = uploadDir.resolve(fileName);
            Files.copy(profilePicture.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            user.setProfilePicture("/uploads/" + fileName);
        }

        return userRepository.save(user);
    }

    public Optional<User> updateUser(Integer id, User updatedUser) {
        return userRepository.findById(id).map(existingUser -> {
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

            if (updatedUser.getPasswordHash() != null && !updatedUser.getPasswordHash().isEmpty()) {
                existingUser.setPasswordHash(updatedUser.getPasswordHash());
            }

            if (updatedUser.getRefreshToken() != null) {
                existingUser.setRefreshToken(updatedUser.getRefreshToken());
            }
            if (updatedUser.getRefreshTokenExpiry() != null) {
                existingUser.setRefreshTokenExpiry(updatedUser.getRefreshTokenExpiry());
            }

            return userRepository.save(existingUser);
        });
    }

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
        String folder = "uploads";
        String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path directory = Paths.get(folder);
        Files.createDirectories(directory);

        Path filepath = directory.resolve(filename);
        Files.copy(file.getInputStream(), filepath, StandardCopyOption.REPLACE_EXISTING);

        return "/uploads/" + filename;
    }
}
