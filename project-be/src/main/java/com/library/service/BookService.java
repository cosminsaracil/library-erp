package com.library.service;

import com.library.dto.BookDTO;
import com.library.dto.CategoryDTO;
import com.library.dto.PhysicalCopyDTO;
import com.library.entity.Book;
import com.library.entity.Category;
import com.library.entity.PhysicalCopy;
import com.library.exception.CustomExceptions;
import com.library.repository.BookRepository;
import com.library.repository.CategoryRepository;
import com.library.repository.PhysicalCopyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BookService {
    private final BookRepository bookRepository;
    private final CategoryRepository categoryRepository;
    private final PhysicalCopyRepository physicalCopyRepository;
    private final FileStorageService fileStorageService;

    public BookService(BookRepository bookRepository, CategoryRepository categoryRepository,
                     PhysicalCopyRepository physicalCopyRepository, FileStorageService fileStorageService) {
        this.bookRepository = bookRepository;
        this.categoryRepository = categoryRepository;
        this.physicalCopyRepository = physicalCopyRepository;
        this.fileStorageService = fileStorageService;
    }

    public List<BookDTO> getAllBooks() {
        // Load all books and then load their physical copies separately
        List<Book> books = bookRepository.findAll();
        // Load physical copies for each book using book ID (more reliable)
        // Don't set the collection directly - instead clear and add to avoid cascade issues
        books.forEach(book -> {
            List<PhysicalCopy> copies = physicalCopyRepository.findByBookId(book.getId());
            if (book.getPhysicalCopies() == null) {
                book.setPhysicalCopies(new ArrayList<>());
            } else {
                book.getPhysicalCopies().clear();
            }
            if (copies != null) {
                book.getPhysicalCopies().addAll(copies);
            }
        });
        return books.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<BookDTO> searchBooks(String query, String author, String category, String publisher, String collection, Integer year) {
        List<Book> books = bookRepository.searchBooks(query, author, category, publisher, collection, year);
        // Load physical copies for each book to ensure accurate counts using book ID
        // Don't set the collection directly - instead clear and add to avoid cascade issues
        books.forEach(book -> {
            List<PhysicalCopy> copies = physicalCopyRepository.findByBookId(book.getId());
            if (book.getPhysicalCopies() == null) {
                book.setPhysicalCopies(new ArrayList<>());
            } else {
                book.getPhysicalCopies().clear();
            }
            if (copies != null) {
                book.getPhysicalCopies().addAll(copies);
            }
        });
        return books.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public BookDTO getBookById(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new CustomExceptions.ResourceNotFoundException("Book not found"));
        return convertToDTO(book);
    }

    @Transactional
    public BookDTO createBook(BookDTO bookDTO, MultipartFile pdfFile, Integer numberOfCopies) {
        Book book = new Book();
        book.setTitle(bookDTO.getTitle());
        book.setAuthor(bookDTO.getAuthor());
        book.setPublisher(bookDTO.getPublisher());
        book.setCollection(bookDTO.getCollection());
        book.setEdition(bookDTO.getEdition());
        book.setIsbn(bookDTO.getIsbn());
        book.setTranslator(bookDTO.getTranslator());
        book.setPageCount(bookDTO.getPageCount());
        book.setFormat(bookDTO.getFormat());
        book.setCoverType(bookDTO.getCoverType());
        book.setPublicationDate(bookDTO.getPublicationDate());

        // Handle multiple categories
        if (bookDTO.getCategories() != null && !bookDTO.getCategories().isEmpty()) {
            List<Category> categories = new ArrayList<>();
            for (CategoryDTO categoryDTO : bookDTO.getCategories()) {
                if (categoryDTO.getId() != null) {
                    Category category = categoryRepository.findById(categoryDTO.getId())
                            .orElseThrow(() -> new CustomExceptions.ResourceNotFoundException("Category not found: " + categoryDTO.getId()));
                    categories.add(category);
                }
            }
            book.setCategories(categories);
        }

        if (pdfFile != null && !pdfFile.isEmpty()) {
            try {
                String filename = fileStorageService.storeFile(pdfFile, "book_pdf");
                book.setPdfPath(filename);
            } catch (Exception e) {
                throw new CustomExceptions.BadRequestException("Failed to upload PDF: " + e.getMessage());
            }
        }

        book = bookRepository.save(book);

        // Create physical copies if specified
        if (numberOfCopies != null && numberOfCopies > 0) {
            List<PhysicalCopy> newCopies = new ArrayList<>();
            for (int i = 1; i <= numberOfCopies; i++) {
                String copyNumber = "Copy " + i;
                PhysicalCopy copy = new PhysicalCopy();
                copy.setBook(book);
                copy.setCopyNumber(copyNumber);
                copy.setStatus(PhysicalCopy.CopyStatus.AVAILABLE);
                newCopies.add(copy);
            }
            physicalCopyRepository.saveAll(newCopies);
            // Flush to ensure copies are persisted in the database
            physicalCopyRepository.flush();
        }
        
        // Reload physical copies directly from database using book ID (more reliable)
        // Don't set the collection directly - instead clear and add to avoid cascade issues
        List<PhysicalCopy> allCopies = physicalCopyRepository.findByBookId(book.getId());
        if (book.getPhysicalCopies() == null) {
            book.setPhysicalCopies(new ArrayList<>());
        } else {
            book.getPhysicalCopies().clear();
        }
        if (allCopies != null) {
            book.getPhysicalCopies().addAll(allCopies);
        }

        return convertToDTO(book);
    }

    @Transactional
    public BookDTO updateBook(Long id, BookDTO bookDTO, MultipartFile pdfFile, Integer numberOfCopies) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new CustomExceptions.ResourceNotFoundException("Book not found"));

        book.setTitle(bookDTO.getTitle());
        book.setAuthor(bookDTO.getAuthor());
        book.setPublisher(bookDTO.getPublisher());
        book.setCollection(bookDTO.getCollection());
        book.setEdition(bookDTO.getEdition());
        book.setIsbn(bookDTO.getIsbn());
        book.setTranslator(bookDTO.getTranslator());
        book.setPageCount(bookDTO.getPageCount());
        book.setFormat(bookDTO.getFormat());
        book.setCoverType(bookDTO.getCoverType());
        book.setPublicationDate(bookDTO.getPublicationDate());

        // Handle multiple categories
        if (bookDTO.getCategories() != null && !bookDTO.getCategories().isEmpty()) {
            List<Category> categories = new ArrayList<>();
            for (CategoryDTO categoryDTO : bookDTO.getCategories()) {
                if (categoryDTO.getId() != null) {
                    Category category = categoryRepository.findById(categoryDTO.getId())
                            .orElseThrow(() -> new CustomExceptions.ResourceNotFoundException("Category not found: " + categoryDTO.getId()));
                    categories.add(category);
                }
            }
            book.setCategories(categories);
        } else {
            // Clear categories if none provided
            book.setCategories(new ArrayList<>());
        }

        if (pdfFile != null && !pdfFile.isEmpty()) {
            try {
                if (book.getPdfPath() != null) {
                    fileStorageService.deleteFile(book.getPdfPath());
                }
                String filename = fileStorageService.storeFile(pdfFile, "book_pdf");
                book.setPdfPath(filename);
            } catch (Exception e) {
                throw new CustomExceptions.BadRequestException("Failed to upload PDF: " + e.getMessage());
            }
        }

        book = bookRepository.save(book);

        // Add more physical copies if specified
        if (numberOfCopies != null && numberOfCopies > 0) {
            // Get existing copies count from repository to ensure accuracy
            int existingCopiesCount = physicalCopyRepository.findByBookId(book.getId()).size();
            List<PhysicalCopy> newCopies = new ArrayList<>();
            for (int i = 1; i <= numberOfCopies; i++) {
                String copyNumber = "Copy " + (existingCopiesCount + i);
                PhysicalCopy copy = new PhysicalCopy();
                copy.setBook(book);
                copy.setCopyNumber(copyNumber);
                copy.setStatus(PhysicalCopy.CopyStatus.AVAILABLE);
                newCopies.add(copy);
            }
            physicalCopyRepository.saveAll(newCopies);
            // Flush to ensure copies are persisted in the database
            physicalCopyRepository.flush();
        }
        
        // Reload physical copies directly from database using book ID (more reliable)
        // Don't set the collection directly - instead clear and add to avoid cascade issues
        List<PhysicalCopy> allCopies = physicalCopyRepository.findByBookId(book.getId());
        if (book.getPhysicalCopies() == null) {
            book.setPhysicalCopies(new ArrayList<>());
        } else {
            book.getPhysicalCopies().clear();
        }
        if (allCopies != null) {
            book.getPhysicalCopies().addAll(allCopies);
        }

        return convertToDTO(book);
    }

    @Transactional
    public void deleteBook(Long id) {
        Book book = bookRepository.findById(id)
                .orElseThrow(() -> new CustomExceptions.ResourceNotFoundException("Book not found"));

        if (book.getPdfPath() != null) {
            try {
                fileStorageService.deleteFile(book.getPdfPath());
            } catch (Exception e) {
                // Log error but continue with deletion
            }
        }

        bookRepository.delete(book);
    }

    @Transactional
    public void addPhysicalCopy(Long bookId, String copyNumber) {
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new CustomExceptions.ResourceNotFoundException("Book not found"));

        if (physicalCopyRepository.findByBookAndCopyNumber(book, copyNumber).isPresent()) {
            throw new CustomExceptions.ConflictException("Copy number already exists for this book");
        }

        PhysicalCopy copy = new PhysicalCopy();
        copy.setBook(book);
        copy.setCopyNumber(copyNumber);
        copy.setStatus(PhysicalCopy.CopyStatus.AVAILABLE);
        physicalCopyRepository.save(copy);
    }

    @Transactional
    public void addBulkPhysicalCopies(Long bookId, int numberOfCopies) {
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new CustomExceptions.ResourceNotFoundException("Book not found"));

        if (numberOfCopies <= 0) {
            throw new CustomExceptions.BadRequestException("Number of copies must be greater than 0");
        }

        if (numberOfCopies > 1000) {
            throw new CustomExceptions.BadRequestException("Cannot create more than 1000 copies at once");
        }

        int existingCopiesCount = book.getPhysicalCopies().size();
        List<PhysicalCopy> newCopies = new ArrayList<>();

        for (int i = 1; i <= numberOfCopies; i++) {
            String copyNumber = "Copy " + (existingCopiesCount + i);
            
            // Check if copy number already exists
            if (physicalCopyRepository.findByBookAndCopyNumber(book, copyNumber).isPresent()) {
                copyNumber = "Copy " + (existingCopiesCount + i) + " (" + System.currentTimeMillis() + ")";
            }

            PhysicalCopy copy = new PhysicalCopy();
            copy.setBook(book);
            copy.setCopyNumber(copyNumber);
            copy.setStatus(PhysicalCopy.CopyStatus.AVAILABLE);
            newCopies.add(copy);
        }

        physicalCopyRepository.saveAll(newCopies);
    }

    private BookDTO convertToDTO(Book book) {
        BookDTO dto = new BookDTO();
        dto.setId(book.getId());
        dto.setTitle(book.getTitle());
        dto.setAuthor(book.getAuthor());
        dto.setPublisher(book.getPublisher());
        dto.setCollection(book.getCollection());
        dto.setEdition(book.getEdition());
        dto.setIsbn(book.getIsbn());
        dto.setTranslator(book.getTranslator());
        dto.setPageCount(book.getPageCount());
        dto.setFormat(book.getFormat());
        dto.setCoverType(book.getCoverType());
        dto.setPublicationDate(book.getPublicationDate());
        dto.setPdfPath(book.getPdfPath());

        // Convert multiple categories to DTOs
        if (book.getCategories() != null && !book.getCategories().isEmpty()) {
            List<CategoryDTO> categoryDTOs = book.getCategories().stream()
                    .map(category -> {
                        CategoryDTO categoryDTO = new CategoryDTO();
                        categoryDTO.setId(category.getId());
                        categoryDTO.setName(category.getName());
                        categoryDTO.setDescription(category.getDescription());
                        return categoryDTO;
                    })
                    .collect(java.util.stream.Collectors.toList());
            dto.setCategories(categoryDTOs);
        }

        // Ensure physicalCopies is not null
        List<PhysicalCopy> copies = book.getPhysicalCopies();
        if (copies == null) {
            copies = new ArrayList<>();
            book.setPhysicalCopies(copies);
        }
        
        int totalCopies = copies.size();
        int availableCopies = (int) copies.stream()
                .filter(copy -> copy.getStatus() == PhysicalCopy.CopyStatus.AVAILABLE)
                .count();

        dto.setTotalCopies(totalCopies);
        dto.setAvailableCopies(availableCopies);

        // Include physical copies
        java.util.List<PhysicalCopyDTO> copyDTOs = copies.stream()
                .map(copy -> {
                    PhysicalCopyDTO copyDTO = new PhysicalCopyDTO();
                    copyDTO.setId(copy.getId());
                    copyDTO.setCopyNumber(copy.getCopyNumber());
                    copyDTO.setStatus(copy.getStatus().name());
                    return copyDTO;
                })
                .collect(java.util.stream.Collectors.toList());
        dto.setPhysicalCopies(copyDTOs);

        return dto;
    }
}

