package com.auction.labProject.controller;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class RedisTestController {

    private final StringRedisTemplate redisTemplate;

    public RedisTestController(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    @GetMapping("/redis-test")
    public String testRedis() {
        // Write to Redis
        redisTemplate.opsForValue().set("test_key", "Hello Redis!");

        // Read from Redis
        return redisTemplate.opsForValue().get("test_key");
    }
}