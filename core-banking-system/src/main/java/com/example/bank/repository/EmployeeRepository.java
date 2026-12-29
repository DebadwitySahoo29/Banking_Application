package com.example.bank.repository;

import com.example.bank.entity.Employee;
import com.example.bank.enums.EmployeeStatus;
import com.example.bank.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    Optional<Employee> findByEmail(String email);
    boolean existsByEmail(String email);
    List<Employee> findByRoleAndStatus(Role role, EmployeeStatus status);
}