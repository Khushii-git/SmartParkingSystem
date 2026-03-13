package com.smartparking.service;

import com.smartparking.dto.DashboardStats;
import com.smartparking.entity.Booking;
import com.smartparking.enums.PaymentType;
import com.smartparking.enums.SlotStatus;
import com.smartparking.repository.BookingRepository;
import com.smartparking.repository.ParkingSlotRepository;
import com.smartparking.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class AdminService {

    @Autowired
    private ParkingSlotRepository slotRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    public DashboardStats getDashboardStats() {
        long totalSlots = slotRepository.count();
        long available = slotRepository.findAll().stream().filter(s -> s.getStatus() == SlotStatus.AVAILABLE).count();
        long occupied = slotRepository.findAll().stream().filter(s -> s.getStatus() == SlotStatus.OCCUPIED).count();
        long reserved = slotRepository.findAll().stream().filter(s -> s.getStatus() == SlotStatus.RESERVED).count();
        
        long bookingsToday = bookingRepository.countBookingsToday();
        BigDecimal revenueToday = paymentRepository.sumRevenueToday();
        if (revenueToday == null) revenueToday = BigDecimal.ZERO;

        List<DashboardStats.OverstayAlert> alerts = new ArrayList<>();
        List<Booking> activeBookings = bookingRepository.findAllActive();
        LocalDateTime now = LocalDateTime.now();

        for (Booking b : activeBookings) {
            long bookedMinutes = b.getBookedDuration() * 60L;
            long actualMinutes = Duration.between(b.getEntryTime(), now).toMinutes();
            if (actualMinutes > bookedMinutes) {
                DashboardStats.OverstayAlert alert = DashboardStats.OverstayAlert.builder()
                        .bookingId("BK" + b.getId())
                        .slotNumber(b.getSlot().getSlotNumber())
                        .vehicleNumber(b.getVehicleNumber())
                        .userName(b.getUser().getName())
                        .contactNumber(b.getUser().getContactNumber())
                        .overstayMinutes(actualMinutes - bookedMinutes)
                        .build();
                alerts.add(alert);
            }
        }

        return DashboardStats.builder()
                .totalSlots(totalSlots)
                .availableSlots(available)
                .occupiedSlots(occupied)
                .reservedSlots(reserved)
                .totalBookingsToday(bookingsToday)
                .revenueToday(revenueToday)
                .overstayAlerts(alerts)
                .build();
    }

    /**
     * Returns a map with:
     *  - upfrontToday: sum of UPFRONT payments today
     *  - overstayToday: sum of OVERSTAY payments today (0 if none)
     *  - dailyHistory: list of {date, total} for past 30 days from DB
     */
    public Map<String, Object> getRevenueStats() {
        BigDecimal upfront = paymentRepository.sumRevenueTodayByType(PaymentType.UPFRONT);
        BigDecimal overstay = paymentRepository.sumRevenueTodayByType(PaymentType.OVERSTAY);
        if (upfront == null) upfront = BigDecimal.ZERO;
        if (overstay == null) overstay = BigDecimal.ZERO;

        List<Object[]> rawHistory = paymentRepository.dailyRevenuePastDays(30);
        List<Map<String, Object>> dailyHistory = new ArrayList<>();
        for (Object[] row : rawHistory) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("date", row[0] != null ? row[0].toString() : "");
            entry.put("revenue", row[1] != null ? row[1] : 0);
            dailyHistory.add(entry);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("upfrontToday", upfront);
        result.put("overstayToday", overstay);
        result.put("totalToday", upfront.add(overstay));
        result.put("dailyHistory", dailyHistory);
        return result;
    }

    public Map<String, Object> getRevenueStatsByDate(LocalDate date) {
        BigDecimal upfront = bookingRepository.sumUpfrontRevenueByDate(date);
        BigDecimal overstay = bookingRepository.sumOverstayRevenueByDate(date);
        long totalBookings = bookingRepository.countBookingsByDate(date);

        Map<String, Object> result = new HashMap<>();
        result.put("date", date.toString());
        result.put("totalRevenue", upfront.add(overstay));
        result.put("upfrontRevenue", upfront);
        result.put("overstayRevenue", overstay);
        result.put("totalBookings", totalBookings);

        List<Object[]> rawHistory = paymentRepository.dailyRevenuePastDays(30);
        List<Map<String, Object>> dailyHistory = new ArrayList<>();
        for (Object[] row : rawHistory) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("date", row[0] != null ? row[0].toString() : "");
            entry.put("revenue", row[1] != null ? row[1] : 0);
            dailyHistory.add(entry);
        }
        result.put("dailyHistory", dailyHistory);

        return result;
    }
}
