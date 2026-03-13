package com.smartparking.repository;

import com.smartparking.entity.ParkingSlot;
import com.smartparking.enums.VehicleType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ParkingSlotRepository extends JpaRepository<ParkingSlot, Long> {
    List<ParkingSlot> findByAreaId(Long areaId);
    List<ParkingSlot> findByAreaIdAndVehicleType(Long areaId, VehicleType vehicleType);
}
