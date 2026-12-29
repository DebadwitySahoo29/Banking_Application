// package com.example.bank.controller;

// import com.example.bank.dto.ManagerHandoverRequest;
// import com.example.bank.dto.RegisterEmployeeRequest;
// import com.example.bank.entity.Employee;
// import com.example.bank.service.AuthService;
// import com.example.bank.service.ManagerHandoverService;

// import jakarta.validation.Valid;
// import lombok.RequiredArgsConstructor;
// import org.springframework.http.ResponseEntity;
// import org.springframework.security.access.prepost.PreAuthorize;
// import org.springframework.web.bind.annotation.*;

// @RestController
// @RequestMapping("/api/admin")
// @RequiredArgsConstructor
// public class AdminController {

//     private final AuthService authService;
//     private final ManagerHandoverService managerHandoverService;
    
//     @PreAuthorize("hasRole('ADMIN')")
//     @PostMapping("/employees")
//     public ResponseEntity<Employee> registerEmployee(@Valid @RequestBody RegisterEmployeeRequest request) {
//         Employee saved = authService.registerEmployee(request);
//         saved.setPassword(null); // don't leak hash back
//         return ResponseEntity.ok(saved);
//     }

//     @PostMapping("/managers/handover")
//     @PreAuthorize("hasRole('ADMIN')")
//     public ResponseEntity<Employee> handoverManager(@Valid @RequestBody ManagerHandoverRequest request) {
//         Employee saved = managerHandoverService.handoverManager(request);
//         saved.setPassword(null);
//         return ResponseEntity.ok(saved);
//     }
// }


package com.example.bank.controller;

import com.example.bank.dto.*;
import com.example.bank.entity.Employee;
import com.example.bank.service.AuthService;
import com.example.bank.service.EmployeeStatusService;
import com.example.bank.service.ManagerHandoverService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AuthService authService;
    private final EmployeeStatusService employeeStatusService;
    private final ManagerHandoverService managerHandoverService;

    @PostMapping("/employees")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Employee> registerEmployee(@Valid @RequestBody RegisterEmployeeRequest request) {
        Employee saved = authService.registerEmployee(request);
        saved.setPassword(null);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/employees/{id}/deactivate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Employee> deactivateEmployee(@PathVariable Long id) {
        return ResponseEntity.ok(employeeStatusService.deactivate(id));
    }

    @PutMapping("/employees/{id}/activate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Employee> reactivateEmployee(@PathVariable Long id) {
        return ResponseEntity.ok(employeeStatusService.reactivate(id));
    }

    @PostMapping("/managers/handover")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Employee> handoverManager(@Valid @RequestBody ManagerHandoverRequest request) {
        Employee saved = managerHandoverService.handoverManager(request);
        saved.setPassword(null);
        return ResponseEntity.ok(saved);
    }
}