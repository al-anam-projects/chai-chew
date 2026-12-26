
package org.example.backend.Orders.repo;

import jakarta.persistence.LockModeType;

import org.example.backend.Orders.entity.DailyOrderSequence;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Optional;

public interface DailyOrderSequenceRepository
        extends JpaRepository<DailyOrderSequence, LocalDate> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT s
        FROM DailyOrderSequence s
        WHERE s.sequenceDate = :date
    """)
    Optional<DailyOrderSequence> findByDateForUpdate(
            @Param("date") LocalDate date
    );
}
