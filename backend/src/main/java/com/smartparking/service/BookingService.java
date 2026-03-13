package com.smartparking.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.google.zxing.BarcodeFormat;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.smartparking.dto.BookingRequest;
import com.smartparking.dto.BookingResponse;
import com.smartparking.entity.Booking;
import com.smartparking.entity.ParkingSlot;
import com.smartparking.entity.Payment;
import com.smartparking.entity.User;
import com.smartparking.enums.BookingStatus;
import com.smartparking.enums.PaymentMode;
import com.smartparking.enums.PaymentType;
import com.smartparking.enums.SlotStatus;
import com.smartparking.exception.BookingNotFoundException;
import com.smartparking.exception.InvalidBookingStatusException;
import com.smartparking.exception.SlotNotAvailableException;
import com.smartparking.exception.UserAlreadyHasActiveBookingException;
import com.smartparking.repository.BookingRepository;
import com.smartparking.repository.ParkingSlotRepository;
import com.smartparking.repository.PaymentRepository;
import com.smartparking.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.time.LocalDate;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private ParkingSlotRepository slotRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private UserRepository userRepository;

    private final ObjectMapper objectMapper = new ObjectMapper().registerModule(new JavaTimeModule());

    @Transactional
    public BookingResponse createBooking(String userEmail, BookingRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (bookingRepository.existsByUserIdAndStatusIn(user.getId(), List.of(BookingStatus.PENDING, BookingStatus.ACTIVE))) {
            throw new UserAlreadyHasActiveBookingException("You already have an active or pending booking.");
        }

        ParkingSlot slot = slotRepository.findById(request.getSlotId())
                .orElseThrow(() -> new RuntimeException("Slot not found"));

        if (slot.getStatus() != SlotStatus.AVAILABLE) {
            throw new SlotNotAvailableException("The selected slot is no longer available.");
        }

        BigDecimal upfrontAmount = slot.getRatePerHour().multiply(new BigDecimal(request.getBookedDuration()));
        
        Booking booking = Booking.builder()
                .user(user)
                .slot(slot)
                .vehicleNumber(request.getVehicleNumber())
                .bookedDuration(request.getBookedDuration())
                .upfrontAmount(upfrontAmount)
                .totalAmount(upfrontAmount)
                .status(BookingStatus.PENDING)
                .build();
        
        booking = bookingRepository.save(booking);

        Payment payment = Payment.builder()
                .booking(booking)
                .amount(upfrontAmount)
                .paymentType(PaymentType.UPFRONT)
                .paymentMode(request.getPaymentMode())
                .build();
        paymentRepository.save(payment);

        slot.setStatus(SlotStatus.RESERVED);
        slotRepository.save(slot);

        booking.setBookingTime(LocalDateTime.now()); // Ensure bookingTime is set for QR immediately
        String qrCodeBase64 = generateQRCode(booking, payment);

        return mapToResponse(booking, qrCodeBase64);
    }

    @Transactional
    public BookingResponse recordEntry(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found: " + bookingId));

        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new InvalidBookingStatusException("Booking must be PENDING to record entry.");
        }

        booking.setEntryTime(LocalDateTime.now());
        booking.setStatus(BookingStatus.ACTIVE);

        ParkingSlot slot = booking.getSlot();
        slot.setStatus(SlotStatus.OCCUPIED);
        
        slotRepository.save(slot);
        booking = bookingRepository.save(booking);

        Payment upfront = paymentRepository.findByBookingIdAndPaymentType(booking.getId(), PaymentType.UPFRONT).orElse(null);
        String qr = (upfront != null) ? generateQRCode(booking, upfront) : null;
        return mapToResponse(booking, qr);
    }

    @Transactional
    public BookingResponse recordExit(Long bookingId, PaymentMode paymentMode) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found: " + bookingId));

        if (booking.getStatus() != BookingStatus.ACTIVE) {
            throw new InvalidBookingStatusException("Booking must be ACTIVE to record exit.");
        }

        booking.setExitTime(LocalDateTime.now());
        
        long actualMinutes = Duration.between(booking.getEntryTime(), booking.getExitTime()).toMinutes();
        long bookedMinutes = booking.getBookedDuration() * 60L;

        BigDecimal overstayAmount = BigDecimal.ZERO;

        if (actualMinutes > bookedMinutes) {
            long overstayMinutes = actualMinutes - bookedMinutes;
            long overstayHours = (long) Math.ceil(overstayMinutes / 60.0);
            overstayAmount = booking.getSlot().getRatePerHour().multiply(new BigDecimal(overstayHours));

            Payment payment = Payment.builder()
                    .booking(booking)
                    .amount(overstayAmount)
                    .paymentType(PaymentType.OVERSTAY)
                    .paymentMode(paymentMode != null ? paymentMode : PaymentMode.CASH)
                    .build();
            paymentRepository.save(payment);
        }

        booking.setOverstayAmount(overstayAmount);
        booking.setTotalAmount(booking.getUpfrontAmount().add(overstayAmount));
        booking.setStatus(BookingStatus.COMPLETED);

        ParkingSlot slot = booking.getSlot();
        slot.setStatus(SlotStatus.AVAILABLE);

        slotRepository.save(slot);
        booking = bookingRepository.save(booking);

        Payment upfront = paymentRepository.findByBookingIdAndPaymentType(booking.getId(), PaymentType.UPFRONT).orElse(null);
        String qr = (upfront != null) ? generateQRCode(booking, upfront) : null;
        return mapToResponse(booking, qr);
    }

    public List<BookingResponse> getMyBookings(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        return bookingRepository.findByUserIdOrderByBookingTimeDesc(user.getId())
                .stream()
                .map(b -> {
                    Payment upfront = paymentRepository.findByBookingIdAndPaymentType(b.getId(), PaymentType.UPFRONT).orElse(null);
                    String qr = (upfront != null) ? generateQRCode(b, upfront) : null;
                    return mapToResponse(b, qr);
                })
                .collect(Collectors.toList());
    }
    
    public List<BookingResponse> getAllBookings() {
        return bookingRepository.findAll()
                .stream()
                .map(b -> {
                    Payment upfront = paymentRepository.findByBookingIdAndPaymentType(b.getId(), PaymentType.UPFRONT).orElse(null);
                    String qr = (upfront != null) ? generateQRCode(b, upfront) : null;
                    return mapToResponse(b, qr);
                })
                .collect(Collectors.toList());
    }

    public List<BookingResponse> getBookingsByDate(LocalDate date) {
        return bookingRepository.findByBookingDate(date)
                .stream()
                .map(b -> {
                    Payment upfront = paymentRepository.findByBookingIdAndPaymentType(b.getId(), PaymentType.UPFRONT).orElse(null);
                    String qr = (upfront != null) ? generateQRCode(b, upfront) : null;
                    return mapToResponse(b, qr);
                })
                .collect(Collectors.toList());
    }
    
    @Transactional
    public void cancelBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId).orElseThrow();
        if (booking.getStatus() == BookingStatus.PENDING) {
            booking.setStatus(BookingStatus.CANCELLED);
            booking.getSlot().setStatus(SlotStatus.AVAILABLE);
            slotRepository.save(booking.getSlot());
            bookingRepository.save(booking);
        }
    }

    @Transactional
    public void adminCancelBooking(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingNotFoundException("Booking not found: " + bookingId));

        if (booking.getStatus() == BookingStatus.COMPLETED || booking.getStatus() == BookingStatus.CANCELLED) {
            throw new InvalidBookingStatusException("Cannot cancel a booking that is already " + booking.getStatus());
        }

        booking.setStatus(BookingStatus.CANCELLED);
        ParkingSlot slot = booking.getSlot();
        slot.setStatus(SlotStatus.AVAILABLE);
        slotRepository.save(slot);
        bookingRepository.save(booking);
    }

    private String generateQRCode(Booking booking, Payment upfrontPayment) {
        try {
            DateTimeFormatter dtf = DateTimeFormatter.ofPattern("yyyy-MM-dd hh:mm a");
            
            LocalDateTime expInTime = booking.getBookingTime();
            LocalDateTime expOutTime = expInTime.plusHours(booking.getBookedDuration());

            Map<String, String> qrData = new HashMap<>();
            qrData.put("bookingId", "BK" + booking.getId());
            qrData.put("userId", String.valueOf(booking.getUser().getId()));
            qrData.put("userName", booking.getUser().getName());
            qrData.put("contactNumber", booking.getUser().getContactNumber());
            qrData.put("vehicleNumber", booking.getVehicleNumber());
            qrData.put("vehicleType", booking.getSlot().getVehicleType().name());
            qrData.put("slotNumber", booking.getSlot().getSlotNumber());
            qrData.put("areaName", booking.getSlot().getArea().getName());
            qrData.put("bookedDuration", booking.getBookedDuration() + " hours");
            qrData.put("inTime", expInTime.format(dtf) + " (Expected)");
            qrData.put("outTime", expOutTime.format(dtf) + " (Expected)");
            qrData.put("amountPaid", booking.getUpfrontAmount().toString());
            qrData.put("paymentMode", upfrontPayment.getPaymentMode().name());
            qrData.put("bookingTime", booking.getBookingTime().format(dtf));
            qrData.put("status", booking.getStatus().name());

            String json = objectMapper.writeValueAsString(qrData);

            QRCodeWriter writer = new QRCodeWriter();
            BitMatrix matrix = writer.encode(json, BarcodeFormat.QR_CODE, 300, 300);
            ByteArrayOutputStream stream = new ByteArrayOutputStream();
            MatrixToImageWriter.writeToStream(matrix, "PNG", stream);
            return "data:image/png;base64," + Base64.getEncoder().encodeToString(stream.toByteArray());
        } catch (Exception e) {
            e.printStackTrace();
            return null; // Should handle cleanly in production
        }
    }

    private BookingResponse mapToResponse(Booking booking, String qrCodeBase64) {
        return BookingResponse.builder()
                .bookingId("BK" + booking.getId())
                .slotNumber(booking.getSlot().getSlotNumber())
                .areaName(booking.getSlot().getArea().getName())
                .vehicleNumber(booking.getVehicleNumber())
                .vehicleType(booking.getSlot().getVehicleType())
                .userName(booking.getUser().getName())
                .userId(booking.getUser().getId())
                .userContact(booking.getUser().getContactNumber())
                .bookedDuration(booking.getBookedDuration())
                .bookingTime(booking.getBookingTime())
                .entryTime(booking.getEntryTime())
                .exitTime(booking.getExitTime())
                .upfrontAmount(booking.getUpfrontAmount())
                .overstayAmount(booking.getOverstayAmount())
                .totalAmount(booking.getTotalAmount())
                .bookingDate(booking.getBookingDate())
                .status(booking.getStatus())
                .qrCodeBase64(qrCodeBase64)
                .build();
    }
}
