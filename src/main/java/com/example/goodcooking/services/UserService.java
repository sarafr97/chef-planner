package com.example.goodcooking.services;

import com.example.goodcooking.dtos.response.user.UserResponse;
import com.example.goodcooking.exceptions.ResourceNotFoundException;
import com.example.goodcooking.mapper.UserMapper;
import com.example.goodcooking.model.User;
import com.example.goodcooking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    //GET /api/users/me
    public UserResponse toUserResponse(){
        User currentUser = getAuthenticatedUser();
        return userMapper.toUserResponse(currentUser);
    }

    // Método auxiliar para saber qué usuario está haciendo la petición en RecipeService y MealPlanService
    public User getAuthenticatedUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado: " + email));
    }
}
