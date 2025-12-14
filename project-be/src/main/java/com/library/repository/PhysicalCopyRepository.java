package com.library.repository;

import com.library.entity.Book;
import com.library.entity.PhysicalCopy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PhysicalCopyRepository extends JpaRepository<PhysicalCopy, Long> {
    List<PhysicalCopy> findByBook(Book book);
    List<PhysicalCopy> findByBookId(Long bookId);
    List<PhysicalCopy> findByBookAndStatus(Book book, PhysicalCopy.CopyStatus status);
    Optional<PhysicalCopy> findByBookAndCopyNumber(Book book, String copyNumber);
}

