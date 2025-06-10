package com.auction.labProject.repository;

import com.auction.labProject.entity.User;
import com.auction.labProject.entity.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Integer> {
    Optional<User> findByEmail(String email);
    Optional<User> findByUsername(String username);

    boolean existsByEmail(String email);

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

    List<User> findByRole(Role role);
    Optional<User> findByPhone(String phone);

}
