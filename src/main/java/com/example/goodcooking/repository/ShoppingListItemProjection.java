package com.example.goodcooking.repository;

import com.example.goodcooking.model.enums.Unit;

import java.math.BigDecimal;

public interface ShoppingListItemProjection {
    Long getIngredientId();

    String getIngredientName();

    BigDecimal getTotalQuantity();

    Unit getUnit();
}
