package com.example.bank.config;

import com.example.bank.entity.Employee;
import com.example.bank.enums.EmployeeStatus;
import com.example.bank.enums.Role;
import com.example.bank.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (employeeRepository.count() == 0) {
            Employee admin = Employee.builder()
        .name("Default Admin")
        .email("admin@bank.com")
        .password(passwordEncoder.encode("Admin@123"))
        .role(Role.ADMIN)
        .status(EmployeeStatus.ACTIVE) // bootstrap admin is active immediately
        .build();

            employeeRepository.save(admin);

            System.out.println("=================================================");
            System.out.println("Default Admin created:");
            System.out.println("Email: admin@bank.com");
            System.out.println("Password: Admin@123");
            System.out.println("CHANGE THIS PASSWORD IMMEDIATELY IN PRODUCTION");
            System.out.println("=================================================");
        }
    }
}