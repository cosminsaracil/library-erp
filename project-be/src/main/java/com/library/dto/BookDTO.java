package com.library.dto;

import lombok.Data;

import java.time.LocalDate;

@Data
public class BookDTO {
    private Long id;
    private String title;
    private String author;
    private String publisher;
    private String collection;
    private String edition;
    private String isbn;
    private String translator;
    private Integer pageCount;
    private String format;
    private String coverType;
    private LocalDate publicationDate;
    private java.util.List<CategoryDTO> categories;
    private String pdfPath;
    private Integer availableCopies;
    private Integer totalCopies;
    private java.util.List<PhysicalCopyDTO> physicalCopies;
}

