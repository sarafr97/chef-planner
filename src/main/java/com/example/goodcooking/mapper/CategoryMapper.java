package com.example.goodcooking.mapper;

import com.example.goodcooking.dtos.request.category.CategoryRequest;
import com.example.goodcooking.dtos.response.category.CategoryResponse;
import com.example.goodcooking.model.Category;
import org.mapstruct.Mapper;

import java.util.List;

@Mapper(componentModel = "spring")
public interface CategoryMapper {
    // Convierte la entidad de base de datos a DTO para devolver los datos al cliente (GET/POST/PUT).
    public CategoryResponse toCategoryResponse (Category category);

    // Convierte el listado completo de categorías de BD a lista de DTOs para el catálogo.
    public List<CategoryResponse> toCategoryResponseList (List<Category> categoryList);

    // Convierte los datos recibidos del formulario/cliente a la entidad para guardarla con JPA.
    public Category toCategoryEntity (CategoryRequest categoryRequest);
}
