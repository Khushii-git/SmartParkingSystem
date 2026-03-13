package com.smartparking.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
public class DashboardStats {
    private long totalSlots;
    private long availableSlots;
    private long occupiedSlots;
    private long reservedSlots;
    private long totalBookingsToday;
    private BigDecimal revenueToday;
    private List<OverstayAlert> overstayAlerts;

    @Data
    @Builder
    public static class OverstayAlert {
        private String bookingId;
        private String slotNumber;
        private String vehicleNumber;
        private String userName;
        private String contactNumber;
        private long overstayMinutes;
    }
}
