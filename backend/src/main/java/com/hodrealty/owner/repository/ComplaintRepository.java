package com.hodrealty.owner.repository;

import com.hodrealty.owner.entity.Complaint;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComplaintRepository extends MongoRepository<Complaint, String> {
    List<Complaint> findByOrgIdOrderByCreatedAtDesc(String orgId);
    List<Complaint> findByTenantIdOrderByCreatedAtDesc(String tenantId);
    List<Complaint> findByOrgIdAndRoomIdOrderByCreatedAtDesc(String orgId, String roomId);
    List<Complaint> findByOrgIdAndStatusOrderByCreatedAtDesc(String orgId, String status);
    long countByOrgIdAndStatus(String orgId, String status);
    long countByOrgId(String orgId);
}
