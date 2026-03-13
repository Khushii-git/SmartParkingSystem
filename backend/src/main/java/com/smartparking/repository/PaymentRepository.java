package com.smartparking.repository;

import com.smartparking.entity.Payment;
import com.smartparking.enums.PaymentType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.paidAt >= CURRENT_DATE")
    BigDecimal sumRevenueToday();

    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.paidAt >= CURRENT_DATE AND p.paymentType = :type")
    BigDecimal sumRevenueTodayByType(@Param("type") PaymentType type);

    java.util.Optional<Payment> findByBookingIdAndPaymentType(Long bookingId, PaymentType paymentType);

    // Returns rows of [date_string, sum] for past N days — works across MySQL, H2, etc.
    @Query(value = "SELECT DATE(paid_at) as day, SUM(amount) as total FROM payments " +
                   "WHERE paid_at >= DATE_SUB(CURDATE(), INTERVAL :days DAY) " +
                   "GROUP BY DATE(paid_at) ORDER BY day ASC", nativeQuery = true)
    List<Object[]> dailyRevenuePastDays(@Param("days") int days);
}
