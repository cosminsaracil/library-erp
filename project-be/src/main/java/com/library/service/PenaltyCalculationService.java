package com.library.service;

import com.library.entity.Loan;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Service
public class PenaltyCalculationService {
    @Value("${penalty.amount-per-day:50}")
    private BigDecimal penaltyPerDay;

    public BigDecimal calculatePenalty(Loan loan) {
        if (loan.getReturnDate() != null) {
            return BigDecimal.ZERO;
        }

        LocalDate today = LocalDate.now();
        if (today.isAfter(loan.getDueDate())) {
            long daysOverdue = ChronoUnit.DAYS.between(loan.getDueDate(), today);
            return penaltyPerDay.multiply(BigDecimal.valueOf(daysOverdue));
        }

        return BigDecimal.ZERO;
    }
}

