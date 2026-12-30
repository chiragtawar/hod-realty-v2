package com.hodrealty.owner.repository;

import com.hodrealty.owner.entity.MeterReading;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MeterReadingRepository extends MongoRepository<MeterReading, String> {
    List<MeterReading> findByOrgIdOrderByReadingDateDesc(String orgId);
    List<MeterReading> findByRoomIdOrderByReadingDateDesc(String roomId);
    Optional<MeterReading> findFirstByRoomIdOrderByReadingDateDesc(String roomId);
    List<MeterReading> findByRoomIdAndBilledFalse(String roomId);
    List<MeterReading> findByTenantIdOrderByReadingDateDesc(String tenantId);
    long countByOrgId(String orgId);
}
