package com.auction.labProject.repository;

import com.auction.labProject.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Integer> {
    Optional<User> findByEmail(String email);
    Optional<User> findByUsername(String username);

    // Remove this method because User entity doesn't have resetToken
    // Optional<User> findByResetToken(String resetToken);

    // Refresh token methods
    Optional<User> findByRefreshToken(String refreshToken);

    @Modifying
    @Transactional
    @Query("UPDATE User u SET u.refreshToken = :refreshToken, u.refreshTokenExpiry = :expiry WHERE u.id = :userId")
    void updateRefreshToken(Integer userId, String refreshToken, Timestamp expiry);

    @Modifying
    @Transactional
    @Query("UPDATE User u SET u.refreshToken = NULL, u.refreshTokenExpiry = NULL WHERE u.id = :userId")
    void clearRefreshToken(Integer userId);

    Optional<User> findById(Integer userId);

    // Additional useful queries
    boolean existsByEmail(String email);
    boolean existsByUsername(String username);
}
