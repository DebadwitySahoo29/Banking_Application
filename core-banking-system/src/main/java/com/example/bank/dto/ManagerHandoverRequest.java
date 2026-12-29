package com.example.bank.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ManagerHandoverRequest {

    @NotBlank
    private String newManagerName;

    @NotBlank @Email
    private String newManagerEmail;

    @NotBlank
    private String newManagerPassword;
}