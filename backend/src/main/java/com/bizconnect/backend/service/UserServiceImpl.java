package com.bizconnect.backend.service;

import com.bizconnect.backend.config.JwtService;
import com.bizconnect.backend.dto.AuthResponse;
import com.bizconnect.backend.dto.LoginRequest;
import com.bizconnect.backend.dto.RegisterRequest;
import com.bizconnect.backend.entity.User;
import com.bizconnect.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    private final JwtService jwtService;

    @Override
    public AuthResponse register(RegisterRequest request) {

        if (request.getEmail() == null ||
                request.getEmail().isBlank()) {

            throw new RuntimeException(
                    "Email is required"
            );
        }

        if (request.getPassword() == null ||
                request.getPassword().isBlank()) {

            throw new RuntimeException(
                    "Password is required"
            );
        }

        if (request.getRole() != com.bizconnect.backend.entity.Role.RETAILER &&
                request.getRole() != com.bizconnect.backend.entity.Role.WHOLESALER) {

            throw new RuntimeException(
                    "Choose a retailer or wholesaler role"
            );
        }

        if (userRepository.existsByEmail(
                request.getEmail())) {

            throw new RuntimeException(
                    "Email already registered"
            );
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(
                        passwordEncoder.encode(
                                request.getPassword()
                        )
                )
                .role(request.getRole())
                .businessName(request.getBusinessName())
                .location(request.getLocation())
                .build();

        User savedUser =
                userRepository.save(user);

        String token =
                jwtService.generateToken(savedUser);

        return new AuthResponse(
                savedUser.getId(),
                savedUser.getName(),
                savedUser.getEmail(),
                savedUser.getRole(),
                savedUser.getBusinessName(),
                savedUser.getLocation(),
                "Registration successful",
                token
        );
    }

    @Override
    public AuthResponse login(LoginRequest request) {

        User user =
                userRepository.findByEmail(
                        request.getEmail()
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Invalid email or password"
                        )
                );

        boolean passwordMatches;

        /*
         * Supports both:
         *
         * 1. Existing plaintext passwords
         * 2. New BCrypt passwords
         *
         * This is useful because your current database
         * may already contain users created before Phase 11.
         */

        if (user.getPassword() != null &&
                user.getPassword().startsWith("$2")) {

            passwordMatches =
                    passwordEncoder.matches(
                            request.getPassword(),
                            user.getPassword()
                    );

        } else {

            passwordMatches =
                    user.getPassword().equals(
                            request.getPassword()
                    );

            /*
             * If an old plaintext password is correct,
             * immediately upgrade it to BCrypt.
             */

            if (passwordMatches) {

                user.setPassword(
                        passwordEncoder.encode(
                                request.getPassword()
                        )
                );

                userRepository.save(user);
            }
        }

        if (!passwordMatches) {

            throw new RuntimeException(
                    "Invalid email or password"
            );
        }

        String token =
                jwtService.generateToken(user);

        return new AuthResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getBusinessName(),
                user.getLocation(),
                "Login successful",
                token
        );
    }
}