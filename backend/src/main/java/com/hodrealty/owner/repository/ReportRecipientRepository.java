package com.hodrealty.owner.repository;

import com.hodrealty.owner.entity.ReportRecipient;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ReportRecipientRepository extends MongoRepository<ReportRecipient, String> {
    List<ReportRecipient> findByOrgId(String orgId);
    Optional<ReportRecipient> findByIdAndOrgId(String id, String orgId);
    Optional<ReportRecipient> findByOrgIdAndEmailIgnoreCase(String orgId, String email);
}
