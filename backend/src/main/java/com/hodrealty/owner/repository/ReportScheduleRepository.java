package com.hodrealty.owner.repository;

import com.hodrealty.owner.entity.ReportSchedule;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ReportScheduleRepository extends MongoRepository<ReportSchedule, String> {
    List<ReportSchedule> findByOrgId(String orgId);
    List<ReportSchedule> findByActiveTrue();
    Optional<ReportSchedule> findByIdAndOrgId(String id, String orgId);
}
