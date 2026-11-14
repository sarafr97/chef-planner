package com.example.goodcooking.mapper;

import com.example.goodcooking.dtos.request.user.UserLoginRequest;
import com.example.goodcooking.dtos.request.user.UserRegisterRequest;
import com.example.goodcooking.dtos.response.user.UserAuthResponse;
import com.example.goodcooking.dtos.response.user.UserDetailResponse;
import com.example.goodcooking.dtos.response.user.UserResponse;
import com.example.goodcooking.model.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface UserMapper {
    // Entidad -> UserResponse (perfil completo)
    public UserResponse toUserResponse(User user);

    // Entidad -> UserDetailResponse (id y name, usado en el detalle de recetas)
    public UserDetailResponse toUserDetailResponse(User user);

    // Entidad + Token JWT -> UserAuthResponse
    public UserAuthResponse toUserAuthResponse(User user, String token);

    // UserRegisterRequest -> Entidad
    // Ignoramos password y campos autogenerados para asignarlos de forma segura en AuthService
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "password", ignore = true)
    @Mapping(target = "role", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    public User toUserEntity(UserRegisterRequest userRegisterRequest);

}
