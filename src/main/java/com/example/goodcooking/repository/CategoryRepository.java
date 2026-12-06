package com.example.goodcooking.repository;

import com.example.goodcooking.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    // Listado público ordenado alfabéticamente para desplegables y filtros
    List<Category> findAllByOrderByNameAsc();

    // Comprobar duplicidad de nombre al dar de alta una categoría
    boolean existsByNameIgnoreCase(String name);

    //Comprobar duplicidad del nombre al modificar una categoría cuando tiene diferente id
    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);
}
