package com.hodrealty.owner.repository;

import com.hodrealty.owner.entity.BackupConfig;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface BackupConfigRepository extends MongoRepository<BackupConfig, String> {
    Optional<BackupConfig> findByOrgId(String orgId);
}
