package com.library.repository;

import com.library.entity.Book;
import com.library.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BookRepository extends JpaRepository<Book, Long> {
    @Query("SELECT DISTINCT b FROM Book b " +
           "LEFT JOIN b.categories c " +
           "WHERE " +
           "(:query IS NULL OR LOWER(b.title) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(b.author) LIKE LOWER(CONCAT('%', :query, '%'))) AND " +
           "(:author IS NULL OR LOWER(b.author) LIKE LOWER(CONCAT('%', :author, '%'))) AND " +
           "(:category IS NULL OR c.name = :category) AND " +
           "(:publisher IS NULL OR LOWER(b.publisher) LIKE LOWER(CONCAT('%', :publisher, '%'))) AND " +
           "(:collection IS NULL OR LOWER(b.collection) LIKE LOWER(CONCAT('%', :collection, '%'))) AND " +
           "(:year IS NULL OR YEAR(b.publicationDate) = :year)")
    List<Book> searchBooks(@Param("query") String query,
                           @Param("author") String author,
                           @Param("category") String category,
                           @Param("publisher") String publisher,
                           @Param("collection") String collection,
                           @Param("year") Integer year);
    
    @Query("SELECT DISTINCT b FROM Book b LEFT JOIN FETCH b.physicalCopies WHERE b.id = :id")
    java.util.Optional<Book> findByIdWithCopies(@Param("id") Long id);
    
    @Query("SELECT DISTINCT b FROM Book b LEFT JOIN FETCH b.physicalCopies")
    List<Book> findAllWithCopies();
}

