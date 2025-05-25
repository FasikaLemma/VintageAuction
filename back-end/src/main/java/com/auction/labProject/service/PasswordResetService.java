package com.auction.labProject.service;

import com.auction.labProject.entity.PasswordReset;
import com.auction.labProject.repository.PasswordResetRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class PasswordResetService {
    private final PasswordResetRepository passwordResetRepository;

    public PasswordResetService(PasswordResetRepository passwordResetRepository) {
        this.passwordResetRepository = passwordResetRepository;
    }

    public PasswordReset saveResetToken(PasswordReset token) {
        return passwordResetRepository.save(token);
    }

    public Optional<PasswordReset> getByToken(String token) {
        return passwordResetRepository.findByToken(token);
    }

    public void deleteResetToken(Long id) {
        passwordResetRepository.deleteById(id);
    }
}
