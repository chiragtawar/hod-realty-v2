package com.hodrealty.owner.service;

import com.hodrealty.owner.dto.ComplaintDto;
import com.hodrealty.owner.entity.Complaint;
import com.hodrealty.owner.repository.ComplaintRepository;
import com.hodrealty.owner.entity.Tenant;
import com.hodrealty.owner.repository.TenantRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final TenantRepository tenantRepository;

    public ComplaintService(ComplaintRepository complaintRepository, TenantRepository tenantRepository) {
        this.complaintRepository = complaintRepository;
        this.tenantRepository = tenantRepository;
    }

    public Complaint createComplaint(ComplaintDto.Request req, String orgId, String tenantIdOverride) {
        String tenantId = tenantIdOverride != null ? tenantIdOverride : req.getTenantId();
        Tenant tenant = null;
        if (tenantId != null && !tenantId.isBlank()) {
            tenant = tenantRepository.findById(tenantId).orElse(null);
        }

        String tenantName = tenant != null ? tenant.getFullName() : "Tenant";
        String propertyId = tenant != null ? tenant.getPropertyId() : null;
        String propertyName = tenant != null ? tenant.getPropertyName() : "Property";
        String roomId = tenant != null ? tenant.getRoomId() : null;
        String roomNumber = tenant != null ? tenant.getRoomNumber() : "-";

        Complaint complaint = new Complaint(
                orgId,
                tenantId,
                tenantName,
                propertyId,
                propertyName,
                roomId,
                roomNumber,
                req.getTitle(),
                req.getDescription(),
                req.getCategory() != null ? req.getCategory() : "GENERAL",
                req.getPriority() != null ? req.getPriority() : "MEDIUM"
        );

        return complaintRepository.save(complaint);
    }

    public List<Complaint> listComplaints(String orgId, String status) {
        if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
            return complaintRepository.findByOrgIdAndStatusOrderByCreatedAtDesc(orgId, status.toUpperCase());
        }
        return complaintRepository.findByOrgIdOrderByCreatedAtDesc(orgId);
    }

    public List<Complaint> listByTenant(String tenantId) {
        return complaintRepository.findByTenantIdOrderByCreatedAtDesc(tenantId);
    }

    public Complaint updateStatus(String id, ComplaintDto.StatusUpdateRequest req) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found: " + id));

        complaint.setStatus(req.getStatus().toUpperCase());
        if (req.getResolutionNotes() != null) {
            complaint.setResolutionNotes(req.getResolutionNotes());
        }
        return complaintRepository.save(complaint);
    }
}
