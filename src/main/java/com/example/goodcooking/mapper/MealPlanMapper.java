package com.example.goodcooking.mapper;

import com.example.goodcooking.dtos.request.mealPlan.EntryRequest;
import com.example.goodcooking.dtos.response.mealPlan.EntryResponse;
import com.example.goodcooking.dtos.response.mealPlan.MealPlanResponse;
import com.example.goodcooking.model.MealPlan;
import com.example.goodcooking.model.MealPlanRecipe;
import com.example.goodcooking.model.Recipe;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import java.util.List;

@Mapper(componentModel = "spring")
public interface MealPlanMapper {
    // Convierte una asignación concreta de comida (día, momento y receta) a su DTO de celda.
    public EntryResponse toEntryResponse (MealPlanRecipe mealPlanRecipe);

    // Convierte la lista de comidas asignadas a su lista de DTOs para la semana.
    public List<EntryResponse> toEntryResponseList(List<MealPlanRecipe> mealPlanRecipes);
    
    // Convierte el plan semanal completo con todas sus comidas planificadas a DTO de respuesta.
    @Mapping(target = "entries", source = "mealPlanRecipes")
    public MealPlanResponse toMealPlanResponse (MealPlan mealPlan);

    // Método auxiliar que usa MapStruct para transformar la entidad Recipe en el resumen ligero de la celda.
    public EntryResponse.RecipeSummary toRecipeSummary(Recipe recipe);

    // Convierte la petición de añadir comida a la entidad intermedia (la receta se vincula en el Service).
    public MealPlanRecipe toMealPlanRecipeEntity(EntryRequest entryRequest);
}
