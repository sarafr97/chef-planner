package com.example.goodcooking.services;

import com.example.goodcooking.dtos.request.ingredient.IngredientRequest;
import com.example.goodcooking.dtos.response.ingredient.IngredientResponse;
import com.example.goodcooking.exceptions.ConflictException;
import com.example.goodcooking.exceptions.ResourceNotFoundException;
import com.example.goodcooking.mapper.IngredientMapper;
import com.example.goodcooking.model.Ingredient;
import com.example.goodcooking.repository.IngredientRepository;
import com.example.goodcooking.repository.RecipeIngredientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class IngredientService {

    private final IngredientRepository ingredientRepository;
    private final IngredientMapper ingredientMapper;
    private final RecipeIngredientRepository recipeIngredientRepository;

    //GET /api/ingredient (lista los ingredientes o los busca por nombre)
    public List<IngredientResponse> getAllIngredients(String q) {
        List<Ingredient> ingredients;

        if (q == null || q.isBlank()) {
            ingredients = this.ingredientRepository.findAllByOrderByNameAsc();
        } else {
            ingredients = this.ingredientRepository.findByNameContainingIgnoreCaseOrderByNameAsc(q.trim());
        }

        return this.ingredientMapper.toIngredientResponseList(ingredients);
    }


    //POST /api/ingredients (crea un ingrediente nuevo)
    public IngredientResponse createIngredient (IngredientRequest ingredientRequest){
        //Comprobamos si existe el ingrediente
        String cleanName = ingredientRequest.name().trim();

        if (this.ingredientRepository.existsByNameIgnoreCase(cleanName)) {
            throw new ConflictException("Ya existe un ingrediente con el nombre: " + cleanName);
        }

        Ingredient ingredient = this.ingredientMapper.toIngredientEntity(ingredientRequest);
        ingredient.setName(cleanName);
        Ingredient newIngredient = this.ingredientRepository.save(ingredient);

        return this.ingredientMapper.toIngredientResponse(newIngredient);
    }

    //PUT /api/ingredients/{id} (editar nombre y unidad por defecto)
    public IngredientResponse updateIngredient(Long id, IngredientRequest ingredientRequest){
        //Comprobamos que exista
        Ingredient  ingredient= ingredientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ingrediente", id));

        //Comprobamos que no exista otro ingrediente con ese mismo nombre
        String cleanName = ingredientRequest.name().trim();

        if (ingredientRepository.existsByNameIgnoreCaseAndIdNot(cleanName, id)) {
            throw new ConflictException("Ya existe otro ingrediente con el nombre: " + cleanName);
        }

        ingredient.setName(cleanName);
        ingredient.setDefaultUnit(ingredientRequest.defaultUnit());
        Ingredient updatedIngredient = ingredientRepository.save(ingredient);
        return this.ingredientMapper.toIngredientResponse(updatedIngredient);
    }


    //DELETE /api/ingredients/{id} (eliminar ingrediente)
    public void deleteIngredient(Long id){
        Ingredient ingredient = ingredientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Ingrediente", id));

        if (recipeIngredientRepository.existsByIngredientId(id)) {
            throw new ConflictException("No se puede eliminar el ingrediente '" + ingredient.getName() + "' porque aparece en alguna receta.");
        }

        this.ingredientRepository.deleteById(id);
    }
}
