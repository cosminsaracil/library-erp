package com.library.controller;

import com.library.dto.LoanDTO;
import com.library.entity.User;
import com.library.repository.UserRepository;
import com.library.service.LoanService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/loans")
@CrossOrigin(origins = "${cors.allowed-origins}")
public class LoanController {
    private final LoanService loanService;
    private final UserRepository userRepository;

    public LoanController(LoanService loanService, UserRepository userRepository) {
        this.loanService = loanService;
        this.userRepository = userRepository;
    }

    @GetMapping("/active")
    public ResponseEntity<List<LoanDTO>> getActiveLoans(Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow();
        return ResponseEntity.ok(loanService.getActiveLoans(user));
    }

    @GetMapping("/history")
    public ResponseEntity<List<LoanDTO>> getLoanHistory(Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow();
        return ResponseEntity.ok(loanService.getLoanHistory(user));
    }

    @GetMapping("/overdue")
    public ResponseEntity<List<LoanDTO>> getOverdueLoans() {
        return ResponseEntity.ok(loanService.getOverdueLoans());
    }

    @GetMapping("/my-loans")
    public ResponseEntity<List<LoanDTO>> getMyLoans(Authentication authentication) {
        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow();
        return ResponseEntity.ok(loanService.getMyLoans(user));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<LoanDTO> createLoan(
            @RequestParam Long userId,
            @RequestParam Long copyId,
            @RequestParam LocalDate borrowDate,
            @RequestParam LocalDate dueDate) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(loanService.createLoan(userId, copyId, borrowDate, dueDate));
    }

    @PutMapping("/{id}/return")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<LoanDTO> returnLoan(@PathVariable Long id) {
        return ResponseEntity.ok(loanService.returnLoan(id));
    }
}

