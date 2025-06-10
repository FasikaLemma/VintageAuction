package com.auction.labProject.service;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Service
public class VerificationService {

    private final StringRedisTemplate redisTemplate;

    public VerificationService(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    private String buildCodeKey(String email) {
        return "verify:code:" + email;
    }

    private String buildSentKey(String email) {
        return "verify:sent:" + email;
    }

    public String generateAndStoreCode(String email) {
        String codeKey = buildCodeKey(email);
        String sentKey = buildSentKey(email);
        System.out.println("[DEBUG] Checking if code already sent with key: " + sentKey);

        if (redisTemplate.hasKey(sentKey)) {
            System.out.println("[DEBUG] Code already sent. Aborting.");
            throw new IllegalStateException("Verification code already sent.");
        }

        String code = String.valueOf((int)(Math.random() * 900_000) + 100_000);
        System.out.println("[DEBUG] Generated code: " + code);

        redisTemplate.opsForValue().set(codeKey, code, 5, TimeUnit.MINUTES);
        redisTemplate.opsForValue().set(sentKey, "sent", 5, TimeUnit.MINUTES);
        System.out.println("[DEBUG] Code and sent keys saved to Redis.");

        return code;
    }

    public boolean verifyCode(String email, String inputCode) {
        String codeKey = buildCodeKey(email);
        String storedCode = redisTemplate.opsForValue().get(codeKey);

        System.out.println("Expected code from Redis: " + storedCode);
        System.out.println("User input code: " + inputCode);

        return storedCode != null && storedCode.equals(inputCode);
    }


}
