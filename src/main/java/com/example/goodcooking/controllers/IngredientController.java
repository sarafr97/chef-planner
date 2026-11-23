package com.example.goodcooking.controllers;

import com.example.goodcooking.dtos.request.ingredient.IngredientRequest;
import com.example.goodcooking.dtos.response.ingredient.IngredientResponse;
import com.example.goodcooking.services.IngredientService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/ingredients")
public class IngredientController {

    private final IngredientService ingredientService;

    @GetMapping
    @ResponseStatus(HttpStatus.OK)
    public List<IngredientResponse> getAllIngredients(@RequestParam(required = false) String q) {
        return ingredientService.getAllIngredients(q);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public IngredientResponse createIngredient(@Valid @RequestBody IngredientRequest ingredientRequest) {
        return ingredientService.createIngredient(ingredientRequest);
    }

    @PutMapping("/{id}")
    @ResponseStatus(HttpStatus.OK)
    public IngredientResponse updateIngredient(@PathVariable Long id,
                                               @Valid @RequestBody IngredientRequest ingredientRequest) {
        return ingredientService.updateIngredient(id, ingredientRequest);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteIngredient(@PathVariable Long id) {
        ingredientService.deleteIngredient(id);
    }
}
