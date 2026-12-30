package com.example.MSK_Electric_Electronics.exception;

import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
public class InsufficientStockException extends RuntimeException {

    private final List<ShortageItem> shortageItems;

    public InsufficientStockException(String message, List<ShortageItem> shortageItems) {
        super(message);
        this.shortageItems = shortageItems;
    }

    public record ShortageItem(
            Long productId,
            String productName,
            String unit,
            BigDecimal availableQty,
            BigDecimal requestedQty,
            BigDecimal negativeResult
    ) {
    }
}
