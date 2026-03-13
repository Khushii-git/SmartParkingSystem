package com.smartparking.dto;

import com.smartparking.enums.BookingStatus;
import com.smartparking.enums.VehicleType;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class BookingResponse {
    private String bookingId; // e.g., "BK" + id
    private String slotNumber;
    private String areaName;
    private String vehicleNumber;
    private VehicleType vehicleType;
    private String userName;
    private Long userId;
    private String userContact;
    private Integer bookedDuration;
    private LocalDateTime bookingTime;
    private LocalDateTime entryTime;
    private LocalDateTime exitTime;
    private BigDecimal upfrontAmount;
    private BigDecimal overstayAmount;
    private BigDecimal totalAmount;
    private LocalDate bookingDate;
    private BookingStatus status;
    private String qrCodeBase64;
}
