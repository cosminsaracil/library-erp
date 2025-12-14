package com.library.service;

import com.library.entity.Loan;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;

@Service
public class EmailService {
    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendDueDateReminder(String toEmail, Loan loan) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(toEmail);
        message.setSubject("Reminder: Book Due Tomorrow");
        message.setText(String.format(
            "Dear %s,\n\n" +
            "This is a reminder that your book loan is due tomorrow.\n\n" +
            "Book: %s by %s\n" +
            "Due Date: %s\n\n" +
            "Please return the book on time to avoid penalties.\n\n" +
            "Best regards,\nLibrary Management System",
            loan.getUser().getUsername(),
            loan.getPhysicalCopy().getBook().getTitle(),
            loan.getPhysicalCopy().getBook().getAuthor(),
            loan.getDueDate().format(DateTimeFormatter.ofPattern("yyyy-MM-dd"))
        ));
        mailSender.send(message);
    }

    public void sendAccountActivated(String toEmail, String username) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(toEmail);
        message.setSubject("Account Activated");
        message.setText(String.format(
            "Dear %s,\n\n" +
            "Your account has been activated. You can now log in and use the library services.\n\n" +
            "Best regards,\nLibrary Management System",
            username
        ));
        mailSender.send(message);
    }
}

