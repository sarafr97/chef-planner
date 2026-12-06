package com.example.goodcooking.controllers;

import com.example.goodcooking.dtos.request.mealPlan.EntryRequest;
import com.example.goodcooking.dtos.response.mealPlan.EntryResponse;
import com.example.goodcooking.dtos.response.mealPlan.MealPlanResponse;
import com.example.goodcooking.dtos.response.mealPlan.ShopListResponse;
import com.example.goodcooking.services.MealPlanService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api")
public class MealPlanController {

    private final MealPlanService mealPlanService;

    //Convierte el texto de la URL en un objeto LocalDate
    @GetMapping("/meal-plans")
    @ResponseStatus(HttpStatus.OK)
    public MealPlanResponse getOrCreateMealPlan(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate weekStart) {
        return mealPlanService.getOrCreateMealPlan(weekStart);
    }

    @PostMapping("/meal-plans/{id}/entries")
    @ResponseStatus(HttpStatus.CREATED)
    public EntryResponse addEntry(@PathVariable Long id,
                                  @Valid @RequestBody EntryRequest request) {
        return mealPlanService.addEntry(id, request);
    }

    @DeleteMapping("/meal-plan-entries/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteEntry(@PathVariable Long id) {
        mealPlanService.deleteEntry(id);
    }

    @GetMapping("/meal-plans/{id}/shopping-list")
    @ResponseStatus(HttpStatus.OK)
    public ShopListResponse getShoppingList(@PathVariable Long id) {
        return mealPlanService.getShoppingList(id);
    }
}