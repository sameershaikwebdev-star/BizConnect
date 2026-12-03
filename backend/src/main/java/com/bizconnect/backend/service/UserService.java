package com.bizconnect.backend.service;

import com.bizconnect.backend.dto.AuthResponse;
import com.bizconnect.backend.dto.LoginRequest;
import com.bizconnect.backend.dto.RegisterRequest;

public interface UserService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);
}