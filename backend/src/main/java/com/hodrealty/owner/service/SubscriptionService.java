package com.hodrealty.owner.service;

import com.hodrealty.owner.entity.Organization;
import com.hodrealty.owner.repository.OrganizationRepository;
import com.hodrealty.owner.repository.RoomRepository;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class SubscriptionService {

    private final OrganizationRepository organizationRepository;
    private final RoomRepository roomRepository;

    public SubscriptionService(OrganizationRepository organizationRepository, RoomRepository roomRepository) {
        this.organizationRepository = organizationRepository;
        this.roomRepository = roomRepository;
    }

    public Map<String, Object> getSubscriptionDetails(String orgId) {
        Organization org = organizationRepository.findById(orgId)
                .orElse(new Organization("House Of Dreams Realty", "HOD-001", "GROWTH", 50));

        long currentRooms = roomRepository.countByOrgIdAndArchivedFalse(orgId);
        int quota = org.getRoomQuota() > 0 ? org.getRoomQuota() : 50;
        long remaining = Math.max(0, quota - currentRooms);

        return Map.of(
                "plan", org.getPlan() != null ? org.getPlan() : "GROWTH",
                "roomQuota", quota,
                "roomsInUse", currentRooms,
                "remainingSlots", remaining,
                "active", org.isActive()
        );
    }

    public Organization upgradePlan(String orgId, String newPlan) {
        Organization org = organizationRepository.findById(orgId)
                .orElseThrow(() -> new IllegalArgumentException("Organization not found: " + orgId));

        int newQuota = switch (newPlan.toUpperCase()) {
            case "STARTER" -> 15;
            case "GROWTH" -> 50;
            case "PRO" -> 200;
            default -> 50;
        };

        org.setPlan(newPlan.toUpperCase());
        org.setRoomQuota(newQuota);
        return organizationRepository.save(org);
    }
}
