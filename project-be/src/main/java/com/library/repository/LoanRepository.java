package com.library.repository;

import com.library.entity.Loan;
import com.library.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface LoanRepository extends JpaRepository<Loan, Long> {
    List<Loan> findByUser(User user);
    List<Loan> findByUserAndStatus(User user, Loan.LoanStatus status);
    List<Loan> findByStatus(Loan.LoanStatus status);
    List<Loan> findByDueDateAndReturnDateIsNull(LocalDate dueDate);
    
    @Query("SELECT l FROM Loan l WHERE l.status = 'ACTIVE' AND l.dueDate < :today AND l.returnDate IS NULL")
    List<Loan> findOverdueLoans(@Param("today") LocalDate today);
    
    @Query("SELECT l FROM Loan l WHERE l.user = :user AND l.status = 'ACTIVE'")
    List<Loan> findActiveLoansByUser(@Param("user") User user);
}

