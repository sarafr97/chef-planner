package com.example.goodcooking.services;

import com.example.goodcooking.mapper.IngredientMapper;
import com.example.goodcooking.repository.IngredientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class IngredientService {

    private final IngredientRepository ingredientRepository;
    private final IngredientMapper ingredientMapper;

    //GET /api/ingredient

    //POST /api/ingredients

    //PUT /api/ingredients/{id}

    //DELETE /api/ingredients/{id}
}
