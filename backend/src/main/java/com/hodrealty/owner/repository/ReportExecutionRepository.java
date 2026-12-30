package com.hodrealty.owner.repository;

import com.hodrealty.owner.entity.ReportExecution;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ReportExecutionRepository extends MongoRepository<ReportExecution, String> {
    List<ReportExecution> findByOrgIdOrderByExecutionDateDesc(String orgId);
    Optional<ReportExecution> findByIdAndOrgId(String id, String orgId);
}
