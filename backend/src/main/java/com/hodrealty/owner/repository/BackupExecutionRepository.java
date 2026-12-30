package com.hodrealty.owner.repository;

import com.hodrealty.owner.entity.BackupExecution;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface BackupExecutionRepository extends MongoRepository<BackupExecution, String> {
    List<BackupExecution> findByOrgIdOrderByStartTimeDesc(String orgId);
    Optional<BackupExecution> findFirstByOrgIdAndBackupStatusOrderByStartTimeDesc(String orgId, String backupStatus);
}
