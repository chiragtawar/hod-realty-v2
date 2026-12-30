package com.hodrealty.owner.repository;

import com.hodrealty.owner.entity.Room;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RoomRepository extends MongoRepository<Room, String> {

    List<Room> findByOrgId(String orgId);

    List<Room> findByOrgIdAndArchived(String orgId, boolean archived);

    List<Room> findByOrgIdAndArchivedFalse(String orgId);

    List<Room> findByOrgIdAndPropertyId(String orgId, String propertyId);

    List<Room> findByOrgIdAndPropertyIdAndArchived(String orgId, String propertyId, boolean archived);

    Optional<Room> findByIdAndOrgId(String id, String orgId);

    Optional<Room> findByOrgIdAndPropertyIdAndRoomNumber(String orgId, String propertyId, String roomNumber);

    long countByOrgId(String orgId);

    long countByOrgIdAndArchived(String orgId, boolean archived);

    long countByOrgIdAndArchivedFalse(String orgId);

    long countByOrgIdAndOccupied(String orgId, boolean occupied);

    long countByPropertyIdAndOccupied(String propertyId, boolean occupied);
}
