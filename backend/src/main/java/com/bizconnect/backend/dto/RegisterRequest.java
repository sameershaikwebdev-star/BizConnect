package com.bizconnect.backend.dto;

import com.bizconnect.backend.entity.Role;
import lombok.Data;

@Data
public class RegisterRequest {

    private String name;
    private String email;
    private String password;
    private Role role;
    private String businessName;
    private String location;
}