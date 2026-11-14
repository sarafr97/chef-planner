package com.example.goodcooking.repository;

import com.example.goodcooking.model.Recipe;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RecipeRepository extends JpaRepository<Recipe, Long> {

    // 1. Catálogo principal: obtiene todas las recetas ordenadas por las más recientes primero
    List<Recipe> findAllByOrderByCreatedAtDesc();

    // 2. Pantalla "Mis recetas": lista solo las recetas creadas por el usuario autenticado
    List<Recipe> findByAuthorIdOrderByCreatedAtDesc(Long authorId);

    // 3. Regla de integridad: comprueba si una categoría tiene recetas antes de permitir borrarla
    //boolean existsByCategoryId(Long categoryId);
}
