package com.hodrealty.owner.repository;

import com.hodrealty.owner.entity.NotificationSettings;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface NotificationSettingsRepository extends MongoRepository<NotificationSettings, String> {
    Optional<NotificationSettings> findByOrgId(String orgId);
}
