package com.example.MSK_Electric_Electronics.util;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

public final class PageUtils {

    public static final int DEFAULT_PAGE_SIZE = 20;
    public static final int MAX_PAGE_SIZE = 100;

    private PageUtils() {
    }

    public static Pageable of(int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size <= 0 ? DEFAULT_PAGE_SIZE : size, MAX_PAGE_SIZE));
        return PageRequest.of(safePage, safeSize);
    }

    public static Pageable limit(int limit) {
        int safeLimit = Math.max(1, Math.min(limit <= 0 ? 15 : limit, 50));
        return PageRequest.of(0, safeLimit);
    }
}
