package com.smartparking.dto;

import lombok.Data;

@Data
public class RegisterRequest {
    private String name;
    private String email;
    private String password;
    private String contactNumber;
    private String role;
}
