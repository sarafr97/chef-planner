package com.example.goodcooking.services;

import com.example.goodcooking.mapper.CategoryMapper;
import com.example.goodcooking.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final CategoryMapper categoryMapper;

    //GET /api/categories

    //POST /api/categories

    //PUT /api/categories/{id}

    //DELETE /api/categories/{id}

}
