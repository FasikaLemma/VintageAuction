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
import java.util.NoSuchElementException;
import java.util.Optional;
import java.util.UUID;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final NotificationService notificationService;

    public UserService(UserRepository userRepository,
                       BCryptPasswordEncoder passwordEncoder,
                       NotificationService notificationService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.notificationService = notificationService;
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
        if (userRepository.findByPhone(dto.getPhone()).isPresent()) {
            throw new IllegalArgumentException("Phone number already registered");
        }

        if (userRepository.findByUsername(dto.getUsername()).isPresent()) {
            throw new IllegalArgumentException("Username already taken");
        }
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

    public User updateProfile(User user, String username, String firstName, String lastName, String email, String phone, String address, String profilePicture) throws IOException {
        if (username != null && !username.isBlank()) {
            Optional<User> existingUser = userRepository.findByUsername(username);
            if (existingUser.isPresent() && !existingUser.get().getId().equals(user.getId())) {
                throw new IllegalArgumentException("Username is already taken");
            }
            user.setUsername(username);
        }

        if (phone != null && !phone.isBlank()) {
            Optional<User> existingUser = userRepository.findByPhone(phone);
            if (existingUser.isPresent() && !existingUser.get().getId().equals(user.getId())) {
                throw new IllegalArgumentException("Phone number is already registered");
            }
            user.setPhone(phone);
        }

        if (firstName != null && !firstName.isBlank()) user.setFirstName(firstName);
        if (lastName != null && !lastName.isBlank()) user.setLastName(lastName);
        if (email != null && !email.isBlank()) user.setEmail(email);
        if (address != null && !address.isBlank()) user.setAddress(address);
        if (profilePicture != null && !profilePicture.isBlank()) user.setProfilePicture(profilePicture);

        return userRepository.save(user);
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
        String folder = "images";
        String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path directory = Paths.get(folder);
        Files.createDirectories(directory);

        Path filepath = directory.resolve(filename);
        Files.copy(file.getInputStream(), filepath, StandardCopyOption.REPLACE_EXISTING);

        return "/images/" + filename;
    }

    public boolean changePassword(Integer userId, String currentPassword, String newPassword) {
        Optional<User> optionalUser = userRepository.findById(userId);
        if (optionalUser.isEmpty()) {
            throw new NoSuchElementException("User not found");
        }

        User user = optionalUser.get();

        // Check if current password is correct
        if (!passwordEncoder.matches(currentPassword, user.getPasswordHash())) {
            return false; // Incorrect current password
        }

        // Check if the new password is the same as the current one
        if (passwordEncoder.matches(newPassword, user.getPasswordHash())) {
            throw new IllegalArgumentException("New password cannot be the same as the current password");
        }

        // Encode and update new password
        String encodedNewPassword = passwordEncoder.encode(newPassword);
        user.setPasswordHash(encodedNewPassword);
        userRepository.save(user);

        // Send notification
        String title = "Password Changed";
        String message = "Your account password has been changed successfully.";
        notificationService.createNotification(user.getId(), title, message, null);

        return true;
    }


    public User updateProfilePicture(Integer userId, MultipartFile profilePicture) throws IOException {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NoSuchElementException("User not found"));

        if (profilePicture == null || profilePicture.isEmpty()) {
            throw new IllegalArgumentException("Profile picture file is missing or empty");
        }

        // Validate file type
        String extension = StringUtils.getFilenameExtension(profilePicture.getOriginalFilename());
        if (extension == null || !List.of("jpg", "jpeg", "png", "gif").contains(extension.toLowerCase())) {
            throw new IllegalArgumentException("Invalid file type");
        }

        if (user.getProfilePicture() != null) {
            Path oldPath = Paths.get("images", Paths.get(user.getProfilePicture()).getFileName().toString());

            // Only delete if it's a file and exists
            if (Files.exists(oldPath) && Files.isRegularFile(oldPath)) {
                Files.delete(oldPath);
            }
        }


        String filePath = saveProfilePicture(profilePicture);
        user.setProfilePicture(filePath);

        return userRepository.save(user);
    }



}
