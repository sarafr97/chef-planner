package com.example.goodcooking.repository;

import com.example.goodcooking.model.MealPlanRecipe;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MealPlanRecipeRepository extends JpaRepository<MealPlanRecipe, Long> {

    // Cargar todas las recetas asignadas a una semana determinada
    List<MealPlanRecipe> findByMealPlanId(Long mealPlanId);

    //Cuando se borra una receta se borra de todos los planificadores semanales
    void deleteByRecipeId(Long recipeId);

    // Consulta agrupada para calcular la lista de la compra sumando cantidades por ingrediente y unidad
    @Query("SELECT ri.ingredient.id AS ingredientId, " +
            "ri.ingredient.name AS ingredientName, " +
            "ri.unit AS unit, " +
            "SUM(ri.quantity) AS totalQuantity " +
            "FROM MealPlanRecipe mpr " +
            "JOIN mpr.recipe r " +
            "JOIN r.recipeIngredients ri " +
            "WHERE mpr.mealPlan.id = :mealPlanId " +
            "GROUP BY ri.ingredient.id, ri.ingredient.name, ri.unit " +
            "ORDER BY ri.ingredient.name ASC")
    //Creamos un molde (projection) porque la consulta devuelve columnas calculadas en vez de una entidad entera.
    //Para definirlo creamos una interfaz con los getters de cada columna
    List<ShoppingListItemProjection> calculateShoppingList(@Param("mealPlanId") Long mealPlanId);
}
