package com.library.service;

import com.library.dto.BookDTO;
import com.library.dto.LoanDTO;
import com.library.entity.Loan;
import com.library.entity.PhysicalCopy;
import com.library.entity.User;
import com.library.exception.CustomExceptions;
import com.library.repository.LoanRepository;
import com.library.repository.PhysicalCopyRepository;
import com.library.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class LoanService {
    private final LoanRepository loanRepository;
    private final UserRepository userRepository;
    private final PhysicalCopyRepository physicalCopyRepository;
    private final PenaltyCalculationService penaltyCalculationService;

    public LoanService(LoanRepository loanRepository, UserRepository userRepository,
                      PhysicalCopyRepository physicalCopyRepository,
                      PenaltyCalculationService penaltyCalculationService) {
        this.loanRepository = loanRepository;
        this.userRepository = userRepository;
        this.physicalCopyRepository = physicalCopyRepository;
        this.penaltyCalculationService = penaltyCalculationService;
    }

    public List<LoanDTO> getActiveLoans(User currentUser) {
        List<Loan> loans;
        if (currentUser.getRole() == User.Role.ADMIN) {
            loans = loanRepository.findByStatus(Loan.LoanStatus.ACTIVE);
        } else {
            loans = loanRepository.findActiveLoansByUser(currentUser);
        }
        return loans.stream()
                .map(loan -> convertToDTO(loan, true))
                .collect(Collectors.toList());
    }

    public List<LoanDTO> getLoanHistory(User currentUser) {
        List<Loan> loans;
        if (currentUser.getRole() == User.Role.ADMIN) {
            loans = loanRepository.findByStatus(Loan.LoanStatus.RETURNED);
        } else {
            loans = loanRepository.findByUserAndStatus(currentUser, Loan.LoanStatus.RETURNED);
        }
        return loans.stream()
                .map(loan -> convertToDTO(loan, false))
                .collect(Collectors.toList());
    }

    public List<LoanDTO> getOverdueLoans() {
        List<Loan> loans = loanRepository.findOverdueLoans(LocalDate.now());
        return loans.stream()
                .map(loan -> {
                    Loan loanWithPenalty = loan;
                    loanWithPenalty.setStatus(Loan.LoanStatus.OVERDUE);
                    return convertToDTO(loanWithPenalty, true);
                })
                .collect(Collectors.toList());
    }

    public List<LoanDTO> getMyLoans(User user) {
        List<Loan> loans = loanRepository.findActiveLoansByUser(user);
        return loans.stream()
                .map(loan -> convertToDTO(loan, true))
                .collect(Collectors.toList());
    }

    @Transactional
    public LoanDTO createLoan(Long userId, Long copyId, LocalDate borrowDate, LocalDate dueDate) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomExceptions.ResourceNotFoundException("User not found"));

        PhysicalCopy copy = physicalCopyRepository.findById(copyId)
                .orElseThrow(() -> new CustomExceptions.ResourceNotFoundException("Physical copy not found"));

        if (copy.getStatus() != PhysicalCopy.CopyStatus.AVAILABLE) {
            throw new CustomExceptions.BadRequestException("Copy is not available");
        }

        Loan loan = new Loan();
        loan.setUser(user);
        loan.setPhysicalCopy(copy);
        loan.setBorrowDate(borrowDate);
        loan.setDueDate(dueDate);
        loan.setStatus(Loan.LoanStatus.ACTIVE);

        copy.setStatus(PhysicalCopy.CopyStatus.BORROWED);
        physicalCopyRepository.save(copy);

        loan = loanRepository.save(loan);
        return convertToDTO(loan, true);
    }

    @Transactional
    public LoanDTO returnLoan(Long loanId) {
        Loan loan = loanRepository.findById(loanId)
                .orElseThrow(() -> new CustomExceptions.ResourceNotFoundException("Loan not found"));

        if (loan.getReturnDate() != null) {
            throw new CustomExceptions.BadRequestException("Loan already returned");
        }

        loan.setReturnDate(LocalDate.now());
        loan.setStatus(Loan.LoanStatus.RETURNED);

        PhysicalCopy copy = loan.getPhysicalCopy();
        copy.setStatus(PhysicalCopy.CopyStatus.AVAILABLE);
        physicalCopyRepository.save(copy);

        loan = loanRepository.save(loan);
        return convertToDTO(loan, false);
    }

    private LoanDTO convertToDTO(Loan loan, boolean calculatePenalty) {
        LoanDTO dto = new LoanDTO();
        dto.setId(loan.getId());
        dto.setBorrowDate(loan.getBorrowDate());
        dto.setDueDate(loan.getDueDate());
        dto.setReturnDate(loan.getReturnDate());
        dto.setStatus(loan.getStatus().name());

        if (loan.getUser() != null) {
            com.library.dto.UserDTO userDTO = new com.library.dto.UserDTO();
            userDTO.setId(loan.getUser().getId());
            userDTO.setUsername(loan.getUser().getUsername());
            userDTO.setEmail(loan.getUser().getEmail());
            dto.setUser(userDTO);
        }

        if (loan.getPhysicalCopy() != null) {
            dto.setCopyNumber(loan.getPhysicalCopy().getCopyNumber());
            if (loan.getPhysicalCopy().getBook() != null) {
                BookDTO bookDTO = new BookDTO();
                bookDTO.setId(loan.getPhysicalCopy().getBook().getId());
                bookDTO.setTitle(loan.getPhysicalCopy().getBook().getTitle());
                bookDTO.setAuthor(loan.getPhysicalCopy().getBook().getAuthor());
                dto.setBook(bookDTO);
            }
        }

        if (calculatePenalty) {
            dto.setPenaltyAmount(penaltyCalculationService.calculatePenalty(loan));
        } else {
            dto.setPenaltyAmount(java.math.BigDecimal.ZERO);
        }

        return dto;
    }
}

