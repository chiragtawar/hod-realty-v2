package com.hodrealty.owner.service;

import com.hodrealty.owner.entity.Organization;
import com.hodrealty.owner.repository.OrganizationRepository;
import com.hodrealty.owner.dto.PropertyDto;
import com.hodrealty.owner.dto.RoomDto;
import com.hodrealty.owner.entity.Property;
import com.hodrealty.owner.entity.Room;
import com.hodrealty.owner.repository.PropertyRepository;
import com.hodrealty.owner.repository.RoomRepository;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final RoomRepository roomRepository;
    private final OrganizationRepository organizationRepository;

    public PropertyService(
            PropertyRepository propertyRepository,
            RoomRepository roomRepository,
            OrganizationRepository organizationRepository) {
        this.propertyRepository = propertyRepository;
        this.roomRepository = roomRepository;
        this.organizationRepository = organizationRepository;
    }

    public List<PropertyDto> getProperties(String orgId) {
        List<Property> properties = propertyRepository.findByOrgId(orgId);
        return properties.stream()
                .map(p -> enrichPropertyDto(p, orgId))
                .collect(Collectors.toList());
    }

    public PropertyDto getPropertyById(String id, String orgId) {
        Property property = propertyRepository.findByIdAndOrgId(id, orgId)
                .orElseThrow(() -> new NoSuchElementException("Property not found with id: " + id));
        return enrichPropertyDto(property, orgId);
    }

    private PropertyDto enrichPropertyDto(Property p, String orgId) {
        List<Room> activeRooms = roomRepository.findByOrgIdAndPropertyIdAndArchived(orgId, p.getId(), false);
        int totalRooms = activeRooms.isEmpty() ? p.getTotalRooms() : activeRooms.size();
        int occupied = (int) activeRooms.stream().filter(Room::isOccupied).count();

        p.setTotalRooms(totalRooms);
        p.setOccupiedRooms(occupied);

        PropertyDto dto = new PropertyDto(p);
        dto.setTotalRooms(totalRooms);
        dto.setOccupiedRooms(occupied);
        dto.setVacantRooms(Math.max(0, totalRooms - occupied));

        // Derive floor configs from existing rooms for legacy properties that don't have floorConfigs saved
        if ((dto.getFloorConfigs() == null || dto.getFloorConfigs().isEmpty()) && !activeRooms.isEmpty()) {
            Map<String, List<Room>> byFloor = activeRooms.stream()
                    .collect(Collectors.groupingBy(
                            r -> r.getFloor() != null && !r.getFloor().isBlank() ? r.getFloor() : "Ground Floor",
                            LinkedHashMap::new,
                            Collectors.toList()
                    ));
            List<PropertyDto.FloorRoomConfig> derived = new ArrayList<>();
            int idx = 0;
            for (Map.Entry<String, List<Room>> entry : byFloor.entrySet()) {
                PropertyDto.FloorRoomConfig fc = new PropertyDto.FloorRoomConfig();
                fc.setFloorNumber(inferFloorNumber(entry.getKey(), idx));
                fc.setFloorName(entry.getKey());
                fc.setRoomCount(entry.getValue().size());
                fc.setDefaultRent(entry.getValue().stream().mapToDouble(Room::getMonthlyRent).findFirst().orElse(5000.0));
                derived.add(fc);
                idx++;
            }
            dto.setFloorConfigs(derived);
            dto.setFloorsCount(derived.size());
            dto.setFloorNames(derived.stream().map(PropertyDto.FloorRoomConfig::getFloorName).toList());
        } else if (dto.getFloorConfigs() != null && !dto.getFloorConfigs().isEmpty()) {
            dto.setFloorsCount(dto.getFloorConfigs().size());
        }

        return dto;
    }

    public PropertyDto createProperty(PropertyDto dto, String orgId) {
        Property property = new Property(
                orgId,
                dto.getName(),
                dto.getAddress(),
                dto.getPropertyType(),
                dto.getTotalRooms(),
                dto.getElectricityRatePerUnit() > 0 ? dto.getElectricityRatePerUnit() : 10.5,
                dto.getDefaultRentDueDay() > 0 ? dto.getDefaultRentDueDay() : 5
        );
        property.setCleaningCharges(Math.max(0, dto.getCleaningCharges()));
        property.setWaterCharges(Math.max(0, dto.getWaterCharges()));
        property.setFloorsCount(dto.getFloorsCount() > 0 ? dto.getFloorsCount() : 1);
        property.setThemeKey(dto.getThemeKey() != null && !dto.getThemeKey().isBlank() ? dto.getThemeKey() : "classic");
        property.setLogoData(dto.getLogoData());
        property = propertyRepository.save(property);
        return enrichPropertyDto(property, orgId);
    }

    public PropertyDto.CreatePropertyWithRoomsResponse createPropertyWithRooms(
            PropertyDto.CreatePropertyWithRoomsRequest req, String orgId) {

        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new NoSuchElementException("Organization not found: " + orgId));

        List<PropertyDto.FloorRoomConfig> configs = req.getFloorConfigs() != null
                ? req.getFloorConfigs()
                : List.of();

        if (configs.size() > 5) {
            throw new IllegalArgumentException("A property can have a maximum of 5 floors (including Ground Floor).");
        }

        int totalToGenerate = configs.stream().mapToInt(c -> Math.max(0, c.getRoomCount())).sum();
        if (totalToGenerate <= 0) {
            throw new IllegalArgumentException("At least one room must be configured across floors.");
        }

        long currentRooms = roomRepository.countByOrgId(orgId);
        if (currentRooms + totalToGenerate > org.getRoomQuota()) {
            throw new IllegalStateException("Creating " + totalToGenerate + " rooms exceeds subscription quota of " +
                    org.getRoomQuota() + " rooms. Currently using " + currentRooms + " rooms. Please upgrade.");
        }

        // Prepare and validate all rooms before persisting anything (retry-safe)
        Set<String> generatedNumbers = new HashSet<>();
        List<Room> pendingRooms = new ArrayList<>();
        List<Property.FloorConfig> savedFloorConfigs = new ArrayList<>();

        for (int idx = 0; idx < configs.size(); idx++) {
            PropertyDto.FloorRoomConfig c = configs.get(idx);
            int floorNum = c.getFloorNumber() >= 0 ? c.getFloorNumber() : idx;
            String floorName = (c.getFloorName() != null && !c.getFloorName().isBlank())
                    ? c.getFloorName().trim()
                    : defaultFloorName(floorNum);
            String prefix = resolveFloorPrefix(floorNum, floorName, c.getPrefix());
            int start = c.getStartingNumber() > 0 ? c.getStartingNumber() : 1;
            int pad = c.getPadding() > 0 ? c.getPadding() : 2;
            String formatStr = "%0" + pad + "d";
            double defaultRent = c.getDefaultRent() > 0 ? c.getDefaultRent() : 5000.0;

            savedFloorConfigs.add(new Property.FloorConfig(floorNum, floorName, c.getRoomCount(), defaultRent));

            List<String> customNums = c.getCustomRoomNumbers();
            if (customNums != null && !customNums.isEmpty()) {
                if (customNums.size() != c.getRoomCount()) {
                    throw new IllegalArgumentException("Custom room numbers count (" + customNums.size() +
                            ") must match room count (" + c.getRoomCount() + ") for " + floorName);
                }
                for (String rawNum : customNums) {
                    if (rawNum == null || rawNum.isBlank()) {
                        throw new IllegalArgumentException("Room number cannot be empty on floor " + floorName);
                    }
                    String roomNumber = rawNum.trim();
                    if (!generatedNumbers.add(roomNumber)) {
                        throw new IllegalArgumentException("Duplicate room number: " + roomNumber + " on floor " + floorName);
                    }
                    pendingRooms.add(new Room(
                            orgId,
                            null,
                            roomNumber,
                            floorName,
                            c.getRoomType() != null && !c.getRoomType().isBlank() ? c.getRoomType() : "SINGLE",
                            defaultRent
                    ));
                }
            } else {
                for (int i = 0; i < c.getRoomCount(); i++) {
                    String roomNumber = prefix + String.format(formatStr, start + i);
                    if (!generatedNumbers.add(roomNumber)) {
                        throw new IllegalArgumentException("Duplicate room number generated: " + roomNumber +
                                " on floor " + floorName);
                    }

                    Room r = new Room(
                            orgId,
                            null,
                            roomNumber,
                            floorName,
                            c.getRoomType() != null && !c.getRoomType().isBlank() ? c.getRoomType() : "SINGLE",
                            defaultRent
                    );
                    pendingRooms.add(r);
                }
            }
        }

        Property property = new Property(
                orgId,
                req.getName().trim(),
                req.getAddress().trim(),
                req.getPropertyType() != null ? req.getPropertyType() : "PG",
                pendingRooms.size(),
                req.getElectricityRatePerUnit() > 0 ? req.getElectricityRatePerUnit() : 10.5,
                req.getDefaultRentDueDay() > 0 ? req.getDefaultRentDueDay() : 5
        );
        property.setCleaningCharges(Math.max(0, req.getCleaningCharges()));
        property.setWaterCharges(Math.max(0, req.getWaterCharges()));
        property.setFloorsCount(savedFloorConfigs.size());
        property.setFloorConfigs(savedFloorConfigs);
        property.setThemeKey(req.getThemeKey() != null && !req.getThemeKey().isBlank() ? req.getThemeKey() : "classic");
        property.setLogoData(req.getLogoData());

        Property savedProperty = propertyRepository.save(property);

        List<Room> savedRooms;
        try {
            for (Room r : pendingRooms) {
                r.setPropertyId(savedProperty.getId());
            }
            savedRooms = roomRepository.saveAll(pendingRooms);
        } catch (Exception ex) {
            // Rollback property if room creation fails so no inconsistent records remain
            propertyRepository.deleteById(savedProperty.getId());
            throw ex;
        }

        PropertyDto.CreatePropertyWithRoomsResponse res = new PropertyDto.CreatePropertyWithRoomsResponse();
        res.setProperty(enrichPropertyDto(savedProperty, orgId));
        res.setRooms(savedRooms.stream().map(r -> {
            RoomDto rd = new RoomDto(r);
            rd.setPropertyName(savedProperty.getName());
            return rd;
        }).collect(Collectors.toList()));
        return res;
    }

    public PropertyDto updateProperty(String id, PropertyDto dto, String orgId) {
        Property property = propertyRepository.findByIdAndOrgId(id, orgId)
                .orElseThrow(() -> new NoSuchElementException("Property not found with id: " + id));

        property.setName(dto.getName().trim());
        property.setAddress(dto.getAddress().trim());
        if (dto.getPropertyType() != null && !dto.getPropertyType().isBlank()) {
            property.setPropertyType(dto.getPropertyType());
        }
        if (dto.getElectricityRatePerUnit() > 0) {
            property.setElectricityRatePerUnit(dto.getElectricityRatePerUnit());
        }
        property.setCleaningCharges(Math.max(0, dto.getCleaningCharges()));
        property.setWaterCharges(Math.max(0, dto.getWaterCharges()));
        if (dto.getDefaultRentDueDay() > 0) {
            property.setDefaultRentDueDay(dto.getDefaultRentDueDay());
        }
        if (dto.getThemeKey() != null && !dto.getThemeKey().isBlank()) {
            property.setThemeKey(dto.getThemeKey());
        }
        if (dto.getLogoData() != null) {
            property.setLogoData(dto.getLogoData().isBlank() ? null : dto.getLogoData());
        }

        // Safely handle floor additions and additional rooms without modifying existing rooms
        if (dto.getFloorConfigs() != null && !dto.getFloorConfigs().isEmpty()) {
            int existingFloorCount = property.getFloorConfigs() != null ? property.getFloorConfigs().size() : 0;
            if (dto.getFloorConfigs().size() > 5 && dto.getFloorConfigs().size() > existingFloorCount) {
                throw new IllegalArgumentException("A property can have a maximum of 5 floors (including Ground Floor).");
            }
            List<Room> existingRooms = roomRepository.findByOrgIdAndPropertyId(orgId, id);
            Set<String> existingNumbers = existingRooms.stream()
                    .map(Room::getRoomNumber)
                    .collect(Collectors.toSet());

            List<Room> newlyAddedRooms = new ArrayList<>();
            List<Property.FloorConfig> updatedConfigs = new ArrayList<>();

            for (int idx = 0; idx < dto.getFloorConfigs().size(); idx++) {
                PropertyDto.FloorRoomConfig cfg = dto.getFloorConfigs().get(idx);
                int floorNum = cfg.getFloorNumber() >= 0 ? cfg.getFloorNumber() : idx;
                String floorName = (cfg.getFloorName() != null && !cfg.getFloorName().isBlank())
                        ? cfg.getFloorName().trim()
                        : defaultFloorName(floorNum);
                double defaultRent = cfg.getDefaultRent() > 0 ? cfg.getDefaultRent() : 5000.0;

                List<Room> floorRooms = existingRooms.stream()
                        .filter(r -> !r.isArchived() && floorName.equalsIgnoreCase(r.getFloor()))
                        .toList();

                int targetCount = Math.max(floorRooms.size(), cfg.getRoomCount());
                int delta = targetCount - floorRooms.size();

                updatedConfigs.add(new Property.FloorConfig(floorNum, floorName, targetCount, defaultRent));

                if (delta > 0) {
                    String prefix = resolveFloorPrefix(floorNum, floorName, cfg.getPrefix());
                    int seq = 1;
                    for (int i = 0; i < delta; i++) {
                        String candidate;
                        do {
                            candidate = prefix + String.format("%02d", seq++);
                        } while (existingNumbers.contains(candidate));
                        existingNumbers.add(candidate);

                        Room newRoom = new Room(
                                orgId,
                                id,
                                candidate,
                                floorName,
                                cfg.getRoomType() != null && !cfg.getRoomType().isBlank() ? cfg.getRoomType() : "SINGLE",
                                defaultRent
                        );
                        newlyAddedRooms.add(newRoom);
                    }
                }
            }

            if (!newlyAddedRooms.isEmpty()) {
                Organization org = organizationRepository.findById(orgId)
                        .orElseThrow(() -> new NoSuchElementException("Organization not found: " + orgId));
                long currentRooms = roomRepository.countByOrgId(orgId);
                if (currentRooms + newlyAddedRooms.size() > org.getRoomQuota()) {
                    throw new IllegalStateException("Adding " + newlyAddedRooms.size() +
                            " rooms exceeds subscription quota of " + org.getRoomQuota() + " rooms.");
                }
                roomRepository.saveAll(newlyAddedRooms);
            }

            property.setFloorConfigs(updatedConfigs);
            property.setFloorsCount(updatedConfigs.size());
        }

        property = propertyRepository.save(property);
        return enrichPropertyDto(property, orgId);
    }

    private String resolveFloorPrefix(int floorNumber, String floorName, String explicitPrefix) {
        if (explicitPrefix != null && !explicitPrefix.isBlank()) {
            return explicitPrefix.trim();
        }
        if (floorNumber == 0 || (floorName != null && floorName.toLowerCase().contains("ground"))) {
            return "G";
        }
        return String.valueOf(floorNumber);
    }

    private String defaultFloorName(int floorNumber) {
        return switch (floorNumber) {
            case 0 -> "Ground Floor";
            case 1 -> "First Floor";
            case 2 -> "Second Floor";
            case 3 -> "Third Floor";
            default -> "Floor " + floorNumber;
        };
    }

    private int inferFloorNumber(String floorName, int fallback) {
        if (floorName == null) return fallback;
        String lower = floorName.toLowerCase();
        if (lower.contains("ground")) return 0;
        if (lower.contains("first")) return 1;
        if (lower.contains("second")) return 2;
        if (lower.contains("third")) return 3;
        String digits = floorName.replaceAll("[^0-9]", "");
        if (!digits.isEmpty()) {
            try {
                return Integer.parseInt(digits);
            } catch (NumberFormatException ignored) {
            }
        }
        return fallback;
    }
}
