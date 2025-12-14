package com.library.scheduler;

import com.library.entity.Loan;
import com.library.repository.LoanRepository;
import com.library.service.EmailService;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class NotificationScheduler {
    private final LoanRepository loanRepository;
    private final EmailService emailService;

    public NotificationScheduler(LoanRepository loanRepository, EmailService emailService) {
        this.loanRepository = loanRepository;
        this.emailService = emailService;
    }

    @Scheduled(cron = "0 0 9 * * *") // Daily at 9 AM
    public void sendDueDateReminders() {
        LocalDate tomorrow = LocalDate.now().plusDays(1);
        List<Loan> loansDueTomorrow = loanRepository.findByDueDateAndReturnDateIsNull(tomorrow);

        for (Loan loan : loansDueTomorrow) {
            try {
                emailService.sendDueDateReminder(loan.getUser().getEmail(), loan);
            } catch (Exception e) {
                // Log error but continue with other loans
                System.err.println("Failed to send reminder for loan " + loan.getId() + ": " + e.getMessage());
            }
        }
    }
}

