package com.example.bank.dto;

import com.example.bank.entity.Customer;
import com.example.bank.enums.KycStatus;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class CustomerResponse {
    private Long id;
    private String fullName;
    private String phoneNumber;
    private String email;
    private String address;
    private LocalDate dateOfBirth;
    private String occupation;
    private KycStatus kycStatus;
    private String kycRejectionReason;
    private String createdByName;
    private LocalDateTime createdAt;

    public static CustomerResponse fromEntity(Customer c) {
        CustomerResponse res = new CustomerResponse();
        res.setId(c.getId());
        res.setFullName(c.getFullName());
        res.setPhoneNumber(c.getPhoneNumber());
        res.setEmail(c.getEmail());
        res.setAddress(c.getAddress());
        res.setDateOfBirth(c.getDateOfBirth());
        res.setOccupation(c.getOccupation());
        res.setKycStatus(c.getKycStatus());
        res.setKycRejectionReason(c.getKycRejectionReason());
        res.setCreatedByName(c.getCreatedBy() != null ? c.getCreatedBy().getName() : null);
        res.setCreatedAt(c.getCreatedAt());
        return res;
    }
}