package com.example.goodcooking.repository;

import com.example.goodcooking.model.RecipeIngredient;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RecipeIngredientRepository extends JpaRepository<RecipeIngredient, Long> {

    // Obtener los ingredientes detallados de una receta concreta
    List<RecipeIngredient> findByRecipeId(Long recipeId);

    // Comprobar si un ingrediente está siendo usado por alguna receta antes de permitir su borrado
    //boolean existsByIngredientId(Long ingredientId);

    // Borrado manual de ingredientes de una receta al actualizarla (si no se delega en el cascade)
    void deleteByRecipeId(Long recipeId);
}
