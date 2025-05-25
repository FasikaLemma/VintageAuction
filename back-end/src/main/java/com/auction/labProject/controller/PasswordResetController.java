package com.auction.labProject.controller;

import com.auction.labProject.entity.PasswordReset;
import com.auction.labProject.service.PasswordResetService;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/password-resets")
public class PasswordResetController {
    private final PasswordResetService passwordResetService;
    public PasswordResetController(PasswordResetService passwordResetService) { this.passwordResetService = passwordResetService; }

    @PostMapping
    public PasswordReset createResetToken(@RequestBody PasswordReset token) {
        return passwordResetService.saveResetToken(token);
    }

    @GetMapping("/{token}")
    public Optional<PasswordReset> getByToken(@PathVariable String token) {
        return passwordResetService.getByToken(token);
    }

    @DeleteMapping("/{id}")
    public void deleteResetToken(@PathVariable Long id) {
        passwordResetService.deleteResetToken(id);
    }
}
