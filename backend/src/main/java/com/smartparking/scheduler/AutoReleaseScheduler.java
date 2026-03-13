package com.smartparking.scheduler;

import com.smartparking.entity.Booking;
import com.smartparking.entity.ParkingSlot;
import com.smartparking.enums.BookingStatus;
import com.smartparking.enums.SlotStatus;
import com.smartparking.repository.BookingRepository;
import com.smartparking.repository.ParkingSlotRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Component
public class AutoReleaseScheduler {

    private static final Logger log = LoggerFactory.getLogger(AutoReleaseScheduler.class);

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private ParkingSlotRepository slotRepository;

    @Scheduled(fixedDelay = 300000) // 5 minutes
    @Transactional
    public void autoReleasePendingBookings() {
        LocalDateTime cutoffTime = LocalDateTime.now().minusMinutes(30);
        List<Booking> staleBookings = bookingRepository.findStalePendingBookings(cutoffTime);
        
        if (!staleBookings.isEmpty()) {
            log.info("Found {} stale bookings to auto-cancel", staleBookings.size());
            for (Booking booking : staleBookings) {
                booking.setStatus(BookingStatus.CANCELLED);
                
                ParkingSlot slot = booking.getSlot();
                slot.setStatus(SlotStatus.AVAILABLE);
                
                slotRepository.save(slot);
                bookingRepository.save(booking);
                
                log.info("Auto-cancelled booking id: {}", booking.getId());
            }
        }
    }
}
