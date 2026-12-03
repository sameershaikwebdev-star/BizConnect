package com.bizconnect.backend.dto;

import com.bizconnect.backend.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    private Long id;

    private String name;

    private String email;

    private Role role;

    private String businessName;

    private String location;

    private String message;

    private String token;
}