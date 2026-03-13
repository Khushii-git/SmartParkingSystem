package com.smartparking.dto;

import com.smartparking.enums.PaymentMode;
import lombok.Data;

@Data
public class BookingRequest {
    private Long slotId;
    private String vehicleNumber;
    private Integer bookedDuration;
    private PaymentMode paymentMode;
}
