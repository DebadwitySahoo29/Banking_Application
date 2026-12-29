package com.example.bank.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class FreezeAccountRequest {

    @NotBlank
    private String reason;
}