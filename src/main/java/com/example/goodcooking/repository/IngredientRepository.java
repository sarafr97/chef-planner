package com.example.goodcooking.repository;

import com.example.goodcooking.model.Ingredient;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface IngredientRepository extends JpaRepository<Ingredient, Long> {
    // Búsqueda para el autocompletado del formulario (GET /api/ingredients?q=...)
    List<Ingredient> findByNameContainingIgnoreCaseOrderByNameAsc(String name);

    // Evitar duplicados al crear ingrediente nuevo
    boolean existsByNameIgnoreCase(String name);

    // Listado completo ordenado (cuando ?q no viene o está vacío)
    List<Ingredient> findAllByOrderByNameAsc();

    //Comprueba duplicados excluyendo el propio ID (para el PUT)
    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    //Para buscar los ingredientes por nombre al añadir una receta
    Optional<Ingredient> findByNameIgnoreCase(String name);
}
