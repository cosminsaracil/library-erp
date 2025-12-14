package com.library.controller;

import com.library.dto.PhysicalCopyDTO;
import com.library.entity.Book;
import com.library.entity.PhysicalCopy;
import com.library.exception.CustomExceptions;
import com.library.repository.BookRepository;
import com.library.repository.PhysicalCopyRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/books/{bookId}/copies")
@CrossOrigin(origins = "${cors.allowed-origins}")
public class PhysicalCopyController {
    private final PhysicalCopyRepository physicalCopyRepository;
    private final BookRepository bookRepository;

    public PhysicalCopyController(PhysicalCopyRepository physicalCopyRepository, BookRepository bookRepository) {
        this.physicalCopyRepository = physicalCopyRepository;
        this.bookRepository = bookRepository;
    }

    @GetMapping
    public ResponseEntity<List<PhysicalCopyDTO>> getCopies(@PathVariable Long bookId) {
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new CustomExceptions.ResourceNotFoundException("Book not found"));

        List<PhysicalCopyDTO> copies = physicalCopyRepository.findByBook(book).stream()
                .map(copy -> {
                    PhysicalCopyDTO dto = new PhysicalCopyDTO();
                    dto.setId(copy.getId());
                    dto.setCopyNumber(copy.getCopyNumber());
                    dto.setStatus(copy.getStatus().name());
                    return dto;
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(copies);
    }
}

