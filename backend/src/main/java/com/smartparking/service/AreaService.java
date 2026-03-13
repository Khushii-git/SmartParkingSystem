package com.smartparking.service;

import com.smartparking.entity.ParkingArea;
import com.smartparking.entity.ParkingSlot;
import com.smartparking.enums.SlotStatus;
import com.smartparking.enums.VehicleType;
import com.smartparking.repository.ParkingAreaRepository;
import com.smartparking.repository.ParkingSlotRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AreaService {

    @Autowired
    private ParkingAreaRepository areaRepository;

    @Autowired
    private ParkingSlotRepository slotRepository;

    public List<ParkingArea> getAllAreas() {
        return areaRepository.findAll();
    }

    public ParkingArea createArea(ParkingArea area) {
        return areaRepository.save(area);
    }

    public ParkingArea updateArea(Long id, ParkingArea areaDetails) {
        ParkingArea area = areaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Area not found"));
        area.setName(areaDetails.getName());
        area.setLocation(areaDetails.getLocation());
        area.setTotalSlots(areaDetails.getTotalSlots());
        return areaRepository.save(area);
    }

    public List<ParkingSlot> getSlotsByArea(Long areaId, String vehicleTypeStr) {
        if (vehicleTypeStr != null && !vehicleTypeStr.isEmpty()) {
            VehicleType vehicleType = VehicleType.valueOf(vehicleTypeStr.toUpperCase());
            return slotRepository.findByAreaIdAndVehicleType(areaId, vehicleType);
        }
        return slotRepository.findByAreaId(areaId);
    }

    public ParkingSlot createSlot(Long areaId, ParkingSlot slot) {
        ParkingArea area = areaRepository.findById(areaId)
                .orElseThrow(() -> new RuntimeException("Area not found"));
        slot.setArea(area);
        slot.setStatus(SlotStatus.AVAILABLE);
        return slotRepository.save(slot);
    }

    public void deleteSlot(Long slotId) {
        slotRepository.deleteById(slotId);
    }

    public ParkingSlot updateSlotStatus(Long slotId, String statusStr) {
        ParkingSlot slot = slotRepository.findById(slotId)
                .orElseThrow(() -> new RuntimeException("Slot not found"));
        slot.setStatus(SlotStatus.valueOf(statusStr.toUpperCase()));
        return slotRepository.save(slot);
    }
}
