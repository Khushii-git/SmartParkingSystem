package com.smartparking.controller;

import com.smartparking.dto.BookingRequest;
import com.smartparking.dto.BookingResponse;
import com.smartparking.enums.PaymentMode;
import com.smartparking.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @PostMapping
    public ResponseEntity<BookingResponse> createBooking(Principal principal, @RequestBody BookingRequest request) {
        return ResponseEntity.ok(bookingService.createBooking(principal.getName(), request));
    }

    @PostMapping("/{id}/entry")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BookingResponse> recordEntry(@PathVariable("id") Long id) {
        return ResponseEntity.ok(bookingService.recordEntry(id));
    }

    @PostMapping("/{id}/exit")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BookingResponse> recordExit(@PathVariable("id") Long id, @RequestBody(required = false) Map<String, String> body) {
        PaymentMode mode = null;
        if (body != null && body.containsKey("paymentMode")) {
            mode = PaymentMode.valueOf(body.get("paymentMode").toUpperCase());
        }
        return ResponseEntity.ok(bookingService.recordExit(id, mode));
    }

    @GetMapping("/my")
    public ResponseEntity<List<BookingResponse>> getMyBookings(Principal principal) {
        return ResponseEntity.ok(bookingService.getMyBookings(principal.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancelBooking(@PathVariable("id") Long id) {
        bookingService.cancelBooking(id);
        return ResponseEntity.ok().build();
    }
}
