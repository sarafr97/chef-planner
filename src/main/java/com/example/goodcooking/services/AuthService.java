package com.example.goodcooking.services;

import com.example.goodcooking.dtos.request.user.UserLoginRequest;
import com.example.goodcooking.dtos.request.user.UserRegisterRequest;
import com.example.goodcooking.dtos.response.user.UserAuthResponse;
import com.example.goodcooking.exceptions.ConflictException;
import com.example.goodcooking.exceptions.ResourceNotFoundException;
import com.example.goodcooking.mapper.UserMapper;
import com.example.goodcooking.model.User;
import com.example.goodcooking.model.enums.Role;
import com.example.goodcooking.repository.UserRepository;
import com.example.goodcooking.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;


@Service
@RequiredArgsConstructor
public class AuthService  {
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    //Para cifrar la contraseña con BCrypt antes de guardarla
    private final PasswordEncoder passwordEncoder;
    //El generador de tokens
    private final JwtService jwtService;
    //Encargado de comprobar si el email y la contraseña introducidos en el login coinciden con lo que hay guardado en Neon
    private final AuthenticationManager authenticationManager;


    //POST /api/auth/register (crear cuenta)
    public UserAuthResponse register(UserRegisterRequest userRegisterRequest){
        String normalizedEmail = userRegisterRequest.email().trim().toLowerCase();

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("Ya existe una cuenta registrada con el email: " + normalizedEmail);
        }

        User user = new User();
        user.setName(userRegisterRequest.name().trim());
        user.setEmail(normalizedEmail);
        user.setPassword(passwordEncoder.encode(userRegisterRequest.password()));
        user.setRole(Role.USER);

        User savedUser = userRepository.save(user);
        //Fabrica el token JWT metiendo dentro ese id, el email y el role
        String token = jwtService.generateToken(savedUser);

        return userMapper.toUserAuthResponse(savedUser, token);
    }


    //POST /api/auth/login (iniciar sesión)
    public UserAuthResponse login(UserLoginRequest userLoginRequest){
        String normalizedEmail =userLoginRequest.email().trim().toLowerCase();

        //Comprobamos que el email existe y la password coincide
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, userLoginRequest.password())
        );

        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado con email: " + normalizedEmail));

        //Generar token con datos de usuario
        String token = jwtService.generateToken(user);

        return userMapper.toUserAuthResponse(user, token);
    }
}
