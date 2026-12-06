package com.example.goodcooking.services;

import com.example.goodcooking.dtos.request.category.CategoryRequest;
import com.example.goodcooking.dtos.response.category.CategoryResponse;
import com.example.goodcooking.exceptions.ConflictException;
import com.example.goodcooking.exceptions.ResourceNotFoundException;
import com.example.goodcooking.mapper.CategoryMapper;
import com.example.goodcooking.model.Category;
import com.example.goodcooking.repository.CategoryRepository;
import com.example.goodcooking.repository.RecipeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;
    private final RecipeRepository recipeRepository;

    //GET /api/categories (listar categorias)
    public List<CategoryResponse> getAllCategories(){
        return this.categoryMapper.toCategoryResponseList(this.categoryRepository.findAll());
    }

    //POST /api/categories (crear)
    public CategoryResponse createCategory (CategoryRequest categoryRequest){
        //Comprobamos si existe la categoria
        String cleanName = categoryRequest.name().trim();

        if (this.categoryRepository.existsByNameIgnoreCase(cleanName)) {
            throw new ConflictException("Ya existe una categoría con el nombre: " + cleanName);
        }

        Category category = this.categoryMapper.toCategoryEntity(categoryRequest);
        category.setName(cleanName);
        Category newCategory = this.categoryRepository.save(category);

        return this.categoryMapper.toCategoryResponse(newCategory);
    }

    //PUT /api/categories/{id} (renombrar una categoría)
    public CategoryResponse updateCategory(Long id, CategoryRequest categoryRequest){
        //Comprobamos que exista
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoría", id));

        //Comprobamos que no exista otra categoría con ese mismo nombre    
        String cleanName = categoryRequest.name().trim();

        if (categoryRepository.existsByNameIgnoreCaseAndIdNot(cleanName, id)) {
            throw new ConflictException("Ya existe otra categoría con el nombre: " + cleanName);
        }        

        category.setName(cleanName);
        Category updatedCategory = categoryRepository.save(category);
        return this.categoryMapper.toCategoryResponse(updatedCategory);
    }


    //DELETE /api/categories/{id}
    public void deleteCategory(Long id){
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoría", id));

        if (recipeRepository.existsByCategoryId(id)) {
            throw new ConflictException("No se puede eliminar la categoría '" + category.getName() + "' porque tiene recetas asociadas");
        }    

        this.categoryRepository.deleteById(id);
    }

}
