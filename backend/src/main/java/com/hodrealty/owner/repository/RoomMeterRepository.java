package com.hodrealty.owner.repository;

import com.hodrealty.owner.entity.RoomMeter;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RoomMeterRepository extends MongoRepository<RoomMeter, String> {
    List<RoomMeter> findByOrgIdAndRoomIdOrderByCreatedAtDesc(String orgId, String roomId);
    Optional<RoomMeter> findFirstByOrgIdAndRoomIdAndStatus(String orgId, String roomId, String status);
}
