package com.example.goodcooking.repository;

import com.example.goodcooking.model.Recipe;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RecipeRepository extends JpaRepository<Recipe, Long> {

    //Catálogo principal: obtiene todas las recetas ordenadas por las más recientes primero
    List<Recipe> findAllByOrderByCreatedAtDesc();

    //Pantalla "Mis recetas": lista solo las recetas creadas por el usuario autenticado
    List<Recipe> findByAuthorIdOrderByCreatedAtDesc(Long authorId);

    //Regla de integridad: comprueba si una categoría tiene recetas antes de permitir borrarla
    boolean existsByCategoryId(Long categoryId);
}
