package com.example.goodcooking.mapper;

import com.example.goodcooking.dtos.request.ingredient.IngredientRequest;
import com.example.goodcooking.dtos.response.ingredient.IngredientResponse;
import com.example.goodcooking.dtos.response.ingredient.RecipeIngredientResponse;
import com.example.goodcooking.model.Ingredient;
import com.example.goodcooking.model.RecipeIngredient;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface IngredientMapper {
    // Convierte el ingrediente del catálogo a DTO para mostrarlo en listados y detalles.
    public IngredientResponse toIngredientResponse (Ingredient ingredient);

    // Convierte la lista de ingredientes del catálogo a DTOs para los desplegables de búsqueda.
    public List<IngredientResponse> toIngredientResponseList (List<Ingredient> ingredientList);

    // Convierte el ingrediente asociado a una receta incluyendo su cantidad, unidad y nombre.
    @Mapping(target = "ingredientId", source = "ingredient.id")
    @Mapping(target = "name", source = "ingredient.name")
    public RecipeIngredientResponse toRecipeIngredientResponse (RecipeIngredient recipeIngredient);

    // Convierte los datos recibidos a la entidad Ingredient para registrarlo en el catálogo.
    public Ingredient toIngredientEntity (IngredientRequest ingredientRequest);
}
