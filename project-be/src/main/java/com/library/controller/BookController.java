package com.library.controller;

import com.library.dto.BookDTO;
import com.library.service.BookService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/books")
@CrossOrigin(origins = "${cors.allowed-origins}")
public class BookController {
    private final BookService bookService;
    private final com.library.service.FileStorageService fileStorageService;

    public BookController(BookService bookService, com.library.service.FileStorageService fileStorageService) {
        this.bookService = bookService;
        this.fileStorageService = fileStorageService;
    }

    @GetMapping
    public ResponseEntity<List<BookDTO>> getAllBooks() {
        return ResponseEntity.ok(bookService.getAllBooks());
    }

    @GetMapping("/search")
    public ResponseEntity<List<BookDTO>> searchBooks(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String author,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String publisher,
            @RequestParam(required = false) String collection,
            @RequestParam(required = false) Integer year) {
        return ResponseEntity.ok(bookService.searchBooks(query, author, category, publisher, collection, year));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookDTO> getBookById(@PathVariable Long id) {
        return ResponseEntity.ok(bookService.getBookById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BookDTO> createBook(
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String author,
            @RequestParam(required = false) String publisher,
            @RequestParam(required = false) String collection,
            @RequestParam(required = false) String edition,
            @RequestParam(required = false) String isbn,
            @RequestParam(required = false) String translator,
            @RequestParam(required = false) Integer pageCount,
            @RequestParam(required = false) String format,
            @RequestParam(required = false) String coverType,
            @RequestParam(required = false) String publicationDate,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) List<Long> categoryIds,
            @RequestParam(value = "pdfFile", required = false) MultipartFile pdfFile,
            @RequestParam(required = false) Integer numberOfCopies) {
        BookDTO bookDTO = new BookDTO();
        bookDTO.setTitle(title);
        bookDTO.setAuthor(author);
        bookDTO.setPublisher(publisher);
        bookDTO.setCollection(collection);
        bookDTO.setEdition(edition);
        bookDTO.setIsbn(isbn);
        bookDTO.setTranslator(translator);
        bookDTO.setPageCount(pageCount);
        bookDTO.setFormat(format);
        bookDTO.setCoverType(coverType);
        if (publicationDate != null && !publicationDate.isEmpty()) {
            bookDTO.setPublicationDate(java.time.LocalDate.parse(publicationDate));
        }
        // Support both single categoryId (backward compatibility) and multiple categoryIds
        List<com.library.dto.CategoryDTO> categoryDTOs = new ArrayList<>();
        if (categoryIds != null && !categoryIds.isEmpty()) {
            for (Long catId : categoryIds) {
                com.library.dto.CategoryDTO categoryDTO = new com.library.dto.CategoryDTO();
                categoryDTO.setId(catId);
                categoryDTOs.add(categoryDTO);
            }
        } else if (categoryId != null) {
            // Backward compatibility: single category
            com.library.dto.CategoryDTO categoryDTO = new com.library.dto.CategoryDTO();
            categoryDTO.setId(categoryId);
            categoryDTOs.add(categoryDTO);
        }
        if (!categoryDTOs.isEmpty()) {
            bookDTO.setCategories(categoryDTOs);
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(bookService.createBook(bookDTO, pdfFile, numberOfCopies));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BookDTO> updateBook(
            @PathVariable Long id,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String author,
            @RequestParam(required = false) String publisher,
            @RequestParam(required = false) String collection,
            @RequestParam(required = false) String edition,
            @RequestParam(required = false) String isbn,
            @RequestParam(required = false) String translator,
            @RequestParam(required = false) Integer pageCount,
            @RequestParam(required = false) String format,
            @RequestParam(required = false) String coverType,
            @RequestParam(required = false) String publicationDate,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) List<Long> categoryIds,
            @RequestParam(value = "pdfFile", required = false) MultipartFile pdfFile,
            @RequestParam(required = false) Integer numberOfCopies) {
        BookDTO bookDTO = new BookDTO();
        bookDTO.setTitle(title);
        bookDTO.setAuthor(author);
        bookDTO.setPublisher(publisher);
        bookDTO.setCollection(collection);
        bookDTO.setEdition(edition);
        bookDTO.setIsbn(isbn);
        bookDTO.setTranslator(translator);
        bookDTO.setPageCount(pageCount);
        bookDTO.setFormat(format);
        bookDTO.setCoverType(coverType);
        if (publicationDate != null && !publicationDate.isEmpty()) {
            bookDTO.setPublicationDate(java.time.LocalDate.parse(publicationDate));
        }
        // Support both single categoryId (backward compatibility) and multiple categoryIds
        List<com.library.dto.CategoryDTO> categoryDTOs = new ArrayList<>();
        if (categoryIds != null && !categoryIds.isEmpty()) {
            for (Long catId : categoryIds) {
                com.library.dto.CategoryDTO categoryDTO = new com.library.dto.CategoryDTO();
                categoryDTO.setId(catId);
                categoryDTOs.add(categoryDTO);
            }
        } else if (categoryId != null) {
            // Backward compatibility: single category
            com.library.dto.CategoryDTO categoryDTO = new com.library.dto.CategoryDTO();
            categoryDTO.setId(categoryId);
            categoryDTOs.add(categoryDTO);
        }
        if (!categoryDTOs.isEmpty()) {
            bookDTO.setCategories(categoryDTOs);
        }
        return ResponseEntity.ok(bookService.updateBook(id, bookDTO, pdfFile, numberOfCopies));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteBook(@PathVariable Long id) {
        bookService.deleteBook(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> downloadPDF(@PathVariable Long id) {
        BookDTO book = bookService.getBookById(id);
        if (book.getPdfPath() == null) {
            return ResponseEntity.notFound().build();
        }

        try {
            Path filePath = fileStorageService.loadFile(book.getPdfPath());
            byte[] fileContent = Files.readAllBytes(filePath);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_PDF);
            headers.setContentDispositionFormData("attachment", book.getPdfPath());

            return ResponseEntity.ok().headers(headers).body(fileContent);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/{id}/copies")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> addPhysicalCopy(
            @PathVariable Long id,
            @RequestParam(required = false) String copyNumber,
            @RequestParam(required = false) Integer numberOfCopies) {
        if (numberOfCopies != null && numberOfCopies > 0) {
            // Bulk creation
            bookService.addBulkPhysicalCopies(id, numberOfCopies);
        } else if (copyNumber != null && !copyNumber.isEmpty()) {
            // Single copy creation
            bookService.addPhysicalCopy(id, copyNumber);
        } else {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok().build();
    }
}

