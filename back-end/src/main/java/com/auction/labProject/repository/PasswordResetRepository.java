package com.auction.labProject.repository;
import com.auction.labProject.entity.PasswordReset;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

import com.auction.labProject.entity.PasswordReset;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

public interface PasswordResetRepository extends JpaRepository<PasswordReset, Long> {
    Optional<PasswordReset> findByToken(String token);

    @Transactional
    void deleteByEmail(String email);

    @Transactional
    void deleteByExpiresAtBefore(LocalDateTime now);
}
