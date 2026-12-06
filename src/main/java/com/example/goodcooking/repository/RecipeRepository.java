package com.example.goodcooking.repository;

import com.example.goodcooking.model.Recipe;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface RecipeRepository extends JpaRepository<Recipe, Long> {

    // Catálogo principal paginado con filtros opcionales (categoryId y texto q)
    @Query("""
    SELECT r FROM Recipe r
    WHERE (:categoryId IS NULL OR r.category.id = :categoryId)
      AND (:search IS NULL OR LOWER(r.title) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%')))
    """)
    Page<Recipe> searchRecipes(
            @Param("categoryId") Long categoryId,
            @Param("search") String search,
            Pageable pageable
    );

    // (Nota: findAll(Pageable pageable) ya viene heredado gratis de JpaRepository)

    //Pantalla "Mis recetas": lista solo las recetas creadas por el usuario autenticado
    List<Recipe> findByAuthorIdOrderByCreatedAtDesc(Long authorId);

    //Regla de integridad: comprueba si una categoría tiene recetas antes de permitir borrarla
    boolean existsByCategoryId(Long categoryId);
}
