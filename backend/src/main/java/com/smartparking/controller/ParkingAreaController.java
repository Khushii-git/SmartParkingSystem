package com.smartparking.controller;

import com.smartparking.entity.ParkingArea;
import com.smartparking.entity.ParkingSlot;
import com.smartparking.service.AreaService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/areas")
public class ParkingAreaController {

    @Autowired
    private AreaService areaService;

    @GetMapping
    public ResponseEntity<List<ParkingArea>> getAllAreas() {
        return ResponseEntity.ok(areaService.getAllAreas());
    }

    @GetMapping("/{id}/slots")
    public ResponseEntity<List<ParkingSlot>> getSlotsForArea(
            @PathVariable("id") Long id,
            @RequestParam(name = "vehicleType", required = false) String vehicleType) {
        return ResponseEntity.ok(areaService.getSlotsByArea(id, vehicleType));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ParkingArea> createArea(@RequestBody ParkingArea area) {
        return ResponseEntity.ok(areaService.createArea(area));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ParkingArea> updateArea(@PathVariable("id") Long id, @RequestBody ParkingArea areaDetails) {
        return ResponseEntity.ok(areaService.updateArea(id, areaDetails));
    }

    @PostMapping("/{id}/slots")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ParkingSlot> createSlot(@PathVariable("id") Long id, @RequestBody ParkingSlot slot) {
        return ResponseEntity.ok(areaService.createSlot(id, slot));
    }

    @DeleteMapping("/slots/{slotId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteSlot(@PathVariable("slotId") Long slotId) {
        areaService.deleteSlot(slotId);
        return ResponseEntity.noContent().build();
    }
}
