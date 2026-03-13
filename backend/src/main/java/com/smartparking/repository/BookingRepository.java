package com.smartparking.repository;

import com.smartparking.entity.Booking;
import com.smartparking.enums.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    
    boolean existsByUserIdAndStatusIn(Long userId, List<BookingStatus> statuses);

    List<Booking> findByUserIdOrderByBookingTimeDesc(Long userId);

    @Query("SELECT b FROM Booking b WHERE b.status = 'PENDING' AND b.entryTime IS NULL AND b.bookingTime < :cutoffTime")
    List<Booking> findStalePendingBookings(LocalDateTime cutoffTime);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.bookingTime >= CURRENT_DATE")
    long countBookingsToday();

    List<Booking> findByBookingDate(LocalDate date);

    @Query("SELECT COALESCE(SUM(b.upfrontAmount), 0) FROM Booking b WHERE b.bookingDate = :date")
    BigDecimal sumUpfrontRevenueByDate(@Param("date") LocalDate date);

    @Query("SELECT COALESCE(SUM(b.overstayAmount), 0) FROM Booking b WHERE b.bookingDate = :date")
    BigDecimal sumOverstayRevenueByDate(@Param("date") LocalDate date);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.bookingDate = :date")
    long countBookingsByDate(@Param("date") LocalDate date);

    List<Booking> findByStatus(BookingStatus status);

    @Query("SELECT b FROM Booking b WHERE b.status = 'ACTIVE'")
    List<Booking> findAllActive();
}
