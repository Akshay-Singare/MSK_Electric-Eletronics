package com.example.MSK_Electric_Electronics.security;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.stereotype.Component;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Lightweight in-memory sliding-window rate limiter to protect /api/auth/login
 * against password brute-force attacks without adding external dependencies.
 */
@Component
public class LoginRateLimiter {

    private static final int MAX_FAILED_ATTEMPTS = 10;
    private static final long WINDOW_MS = 15L * 60L * 1000L;

    private final ConcurrentHashMap<String, Deque<Long>> attempts = new ConcurrentHashMap<>();

    public String buildKey(HttpServletRequest request, String username) {
        String ip = extractClientIp(request);
        String user = username != null ? username.trim().toLowerCase() : "";
        return ip + "|" + user;
    }

    public boolean isBlocked(String key) {
        long now = System.currentTimeMillis();
        Deque<Long> timestamps = attempts.get(key);
        if (timestamps == null) {
            return false;
        }
        synchronized (timestamps) {
            pruneOld(timestamps, now);
            return timestamps.size() >= MAX_FAILED_ATTEMPTS;
        }
    }

    public void recordFailure(String key) {
        long now = System.currentTimeMillis();
        Deque<Long> timestamps = attempts.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (timestamps) {
            pruneOld(timestamps, now);
            timestamps.addLast(now);
        }
    }

    public void reset(String key) {
        attempts.remove(key);
    }

    private void pruneOld(Deque<Long> timestamps, long now) {
        long cutoff = now - WINDOW_MS;
        while (!timestamps.isEmpty() && timestamps.peekFirst() < cutoff) {
            timestamps.pollFirst();
        }
    }

    private String extractClientIp(HttpServletRequest request) {
        if (request == null) {
            return "unknown";
        }
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr() != null ? request.getRemoteAddr() : "unknown";
    }
}
