package com.hodrealty.owner.service;

import com.hodrealty.owner.dto.MeterReadingDto;
import com.hodrealty.owner.entity.MeterReading;
import com.hodrealty.owner.entity.Property;
import com.hodrealty.owner.entity.Room;
import com.hodrealty.owner.entity.RoomMeter;
import com.hodrealty.owner.entity.Tenant;
import com.hodrealty.owner.repository.MeterReadingRepository;
import com.hodrealty.owner.repository.PropertyRepository;
import com.hodrealty.owner.repository.RoomMeterRepository;
import com.hodrealty.owner.repository.RoomRepository;
import com.hodrealty.owner.repository.TenantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.NoSuchElementException;

@Service
public class MeterReadingService {

    private final MeterReadingRepository meterReadingRepository;
    private final RoomRepository roomRepository;
    private final PropertyRepository propertyRepository;
    private final TenantRepository tenantRepository;
    private final RoomMeterRepository roomMeterRepository;

    public MeterReadingService(MeterReadingRepository meterReadingRepository,
                               RoomRepository roomRepository,
                               PropertyRepository propertyRepository,
                               TenantRepository tenantRepository) {
        this(meterReadingRepository, roomRepository, propertyRepository, tenantRepository, null);
    }

    @Autowired
    public MeterReadingService(MeterReadingRepository meterReadingRepository,
                               RoomRepository roomRepository,
                               PropertyRepository propertyRepository,
                               TenantRepository tenantRepository,
                               RoomMeterRepository roomMeterRepository) {
        this.meterReadingRepository = meterReadingRepository;
        this.roomRepository = roomRepository;
        this.propertyRepository = propertyRepository;
        this.tenantRepository = tenantRepository;
        this.roomMeterRepository = roomMeterRepository;
    }

    public RoomMeter ensureActiveMeter(String orgId, Room room) {
        if (roomMeterRepository == null) return null;

        return roomMeterRepository.findFirstByOrgIdAndRoomIdAndStatus(orgId, room.getId(), "ACTIVE")
                .orElseGet(() -> {
                    List<MeterReading> legacyReadings = meterReadingRepository.findByOrgIdOrderByReadingDateDesc(orgId)
                            .stream()
                            .filter(mr -> room.getId().equals(mr.getRoomId()))
                            .toList();

                    double latestReading = legacyReadings.isEmpty() ? 0.0 : legacyReadings.get(0).getCurrentReading();
                    String meterNum = "MTR-" + room.getRoomNumber() + "-01";
                    RoomMeter initial = new RoomMeter(
                            orgId,
                            room.getPropertyId(),
                            room.getId(),
                            meterNum,
                            0.0,
                            LocalDate.now().toString()
                    );
                    initial.setCurrentReading(latestReading);
                    initial.setPaidThroughReading(latestReading);
                    RoomMeter saved = roomMeterRepository.save(initial);

                    // Associate legacy readings without meterId
                    List<MeterReading> toUpdate = legacyReadings.stream()
                            .filter(mr -> mr.getMeterId() == null || mr.getMeterId().isBlank())
                            .peek(mr -> {
                                mr.setMeterId(saved.getId());
                                mr.setMeterNumber(saved.getMeterNumber());
                            })
                            .toList();
                    if (!toUpdate.isEmpty()) {
                        meterReadingRepository.saveAll(toUpdate);
                    }
                    return saved;
                });
    }

    public MeterReadingDto.PreviousResponse getPreviousReading(String roomId) {
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new IllegalArgumentException("Room not found: " + roomId));

        Property property = propertyRepository.findById(room.getPropertyId()).orElse(null);
        String propertyName = property != null ? property.getName() : "Property";
        double rate = property != null && property.getElectricityRatePerUnit() > 0 ? property.getElectricityRatePerUnit() : 10.5;

        double prevReading = 0.0;
        if (roomMeterRepository != null) {
            RoomMeter active = ensureActiveMeter(room.getOrgId(), room);
            if (active != null) {
                prevReading = active.getCurrentReading();
            }
        } else {
            prevReading = meterReadingRepository.findFirstByRoomIdOrderByReadingDateDesc(roomId)
                    .map(MeterReading::getCurrentReading)
                    .orElse(0.0);
        }

        String tenantId = room.getCurrentTenantId();
        String tenantName = room.getCurrentTenantName();
        if ((tenantName == null || tenantName.isBlank()) && tenantId != null) {
            tenantName = tenantRepository.findById(tenantId).map(Tenant::getFullName).orElse(null);
        }

        return new MeterReadingDto.PreviousResponse(
                room.getId(),
                room.getRoomNumber(),
                room.getPropertyId(),
                propertyName,
                tenantId,
                tenantName,
                prevReading,
                rate
        );
    }

    public MeterReading recordReading(MeterReadingDto.Request req, String orgId) {
        Room room = roomRepository.findById(req.getRoomId())
                .orElseThrow(() -> new IllegalArgumentException("Room not found: " + req.getRoomId()));

        Property property = propertyRepository.findById(room.getPropertyId()).orElse(null);
        String propertyName = property != null ? property.getName() : "Property";
        double propertyRate = property != null && property.getElectricityRatePerUnit() > 0
                ? property.getElectricityRatePerUnit()
                : 10.5;

        RoomMeter activeMeter = ensureActiveMeter(orgId, room);
        double prevReading = activeMeter != null
                ? activeMeter.getCurrentReading()
                : meterReadingRepository.findFirstByRoomIdOrderByReadingDateDesc(room.getId())
                        .map(MeterReading::getCurrentReading)
                        .orElse(0.0);

        double currReading = req.getCurrentReading();
        if (currReading < prevReading && !req.isMeterCorrection()) {
            throw new IllegalArgumentException("Current reading (" + currReading + ") cannot be less than previous reading (" + prevReading + ")");
        }

        String tenantId = room.getCurrentTenantId();
        String tenantName = room.getCurrentTenantName();
        if ((tenantName == null || tenantName.isBlank()) && tenantId != null) {
            tenantName = tenantRepository.findById(tenantId).map(Tenant::getFullName).orElse("Tenant");
        }

        String readingDate = (req.getReadingDate() != null && !req.getReadingDate().isBlank())
                ? req.getReadingDate()
                : LocalDate.now().toString();

        double rate = (req.getRatePerUnit() != null && req.getRatePerUnit() > 0)
                ? req.getRatePerUnit()
                : propertyRate;

        MeterReading reading = new MeterReading(
                orgId,
                room.getPropertyId(),
                propertyName,
                room.getId(),
                room.getRoomNumber(),
                tenantId,
                tenantName,
                readingDate,
                prevReading,
                currReading,
                rate
        );
        if (activeMeter != null) {
            reading.setMeterId(activeMeter.getId());
            reading.setMeterNumber(activeMeter.getMeterNumber());
        }

        MeterReading saved = meterReadingRepository.save(reading);

        if (activeMeter != null) {
            activeMeter.setCurrentReading(currReading);
            roomMeterRepository.save(activeMeter);
        }

        return saved;
    }

    public List<RoomMeter> replaceMeter(String orgId, String roomId, MeterReadingDto.ReplaceMeterRequest req) {
        Room room = roomRepository.findByIdAndOrgId(roomId, orgId)
                .orElseThrow(() -> new NoSuchElementException("Room not found: " + roomId));

        RoomMeter existingActive = ensureActiveMeter(orgId, room);
        String newNum = req.getNewMeterNumber().trim();

        // Retry-safe: if an active meter already has the requested new meter number, return current list
        if (existingActive != null && newNum.equalsIgnoreCase(existingActive.getMeterNumber())) {
            return roomMeterRepository.findByOrgIdAndRoomIdOrderByCreatedAtDesc(orgId, roomId);
        }

        Property property = propertyRepository.findById(room.getPropertyId()).orElse(null);
        String propertyName = property != null ? property.getName() : "Property";
        double rate = property != null && property.getElectricityRatePerUnit() > 0
                ? property.getElectricityRatePerUnit()
                : 10.5;

        String repDate = (req.getReplacementDate() != null && !req.getReplacementDate().isBlank())
                ? req.getReplacementDate()
                : LocalDate.now().toString();

        if (existingActive != null) {
            double lastRecorded = existingActive.getCurrentReading();
            double finalReading = req.getFinalReading() != null ? req.getFinalReading() : lastRecorded;
            if (finalReading < lastRecorded) {
                throw new IllegalArgumentException(
                        "Final reading (" + finalReading + ") cannot be less than last recorded reading (" + lastRecorded + ")");
            }

            if (finalReading > lastRecorded) {
                MeterReading finalLog = new MeterReading(
                        orgId,
                        room.getPropertyId(),
                        propertyName,
                        room.getId(),
                        room.getRoomNumber(),
                        room.getCurrentTenantId(),
                        room.getCurrentTenantName(),
                        repDate,
                        lastRecorded,
                        finalReading,
                        rate
                );
                finalLog.setMeterId(existingActive.getId());
                finalLog.setMeterNumber(existingActive.getMeterNumber());
                meterReadingRepository.save(finalLog);

                double remainingCharge = BigDecimal.valueOf(finalReading - lastRecorded)
                        .multiply(BigDecimal.valueOf(rate))
                        .setScale(2, RoundingMode.HALF_UP)
                        .doubleValue();
                existingActive.setUnpaidElectricityAmount(
                        BigDecimal.valueOf(existingActive.getUnpaidElectricityAmount())
                                .add(BigDecimal.valueOf(remainingCharge))
                                .setScale(2, RoundingMode.HALF_UP)
                                .doubleValue()
                );
            }

            existingActive.setCurrentReading(finalReading);
            existingActive.setFinalReading(finalReading);
            existingActive.setReplacementDate(repDate);
            existingActive.setReplacementReason(req.getReplacementReason());
            existingActive.setStatus("REPLACED");
            roomMeterRepository.save(existingActive);
        }

        double initReading = req.getInitialReading() != null ? Math.max(0, req.getInitialReading()) : 0.0;
        String installDate = (req.getInstallationDate() != null && !req.getInstallationDate().isBlank())
                ? req.getInstallationDate()
                : repDate;

        RoomMeter newMeter = new RoomMeter(orgId, room.getPropertyId(), roomId, newNum, initReading, installDate);
        roomMeterRepository.save(newMeter);

        return roomMeterRepository.findByOrgIdAndRoomIdOrderByCreatedAtDesc(orgId, roomId);
    }

    public List<RoomMeter> listMetersForRoom(String orgId, String roomId) {
        Room room = roomRepository.findByIdAndOrgId(roomId, orgId)
                .orElseThrow(() -> new NoSuchElementException("Room not found: " + roomId));
        ensureActiveMeter(orgId, room);
        return roomMeterRepository.findByOrgIdAndRoomIdOrderByCreatedAtDesc(orgId, roomId);
    }

    public List<MeterReading> listReadings(String orgId) {
        return meterReadingRepository.findByOrgIdOrderByReadingDateDesc(orgId);
    }

    public List<MeterReading> listReadingsByRoom(String orgId, String roomId) {
        return meterReadingRepository.findByOrgIdOrderByReadingDateDesc(orgId).stream()
                .filter(r -> roomId.equals(r.getRoomId()))
                .toList();
    }
}
