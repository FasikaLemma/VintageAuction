package com.auction.labProject.controller;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class TestController {
    @GetMapping("/test-error")
    public String testError() {
        throw new RuntimeException("Test exception");
    }

    @GetMapping("/test-security-error")
    public String testSecurityError() {
        throw new AccessDeniedException("Access denied test");
    }

    @GetMapping("/test-auth-error")
    public String testAuthError() {
        throw new AuthenticationException("Authentication failed test") {};
    }
}