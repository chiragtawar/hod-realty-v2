package com.hodrealty.owner.repository;

import com.hodrealty.owner.entity.Tenant;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TenantRepository extends MongoRepository<Tenant, String> {

    List<Tenant> findByOrgId(String orgId);

    List<Tenant> findByOrgIdAndStatus(String orgId, String status);

    List<Tenant> findByOrgIdAndPropertyId(String orgId, String propertyId);

    List<Tenant> findByOrgIdAndRoomId(String orgId, String roomId);

    Optional<Tenant> findByIdAndOrgId(String id, String orgId);

    Optional<Tenant> findByOrgIdAndRoomIdAndStatus(String orgId, String roomId, String status);

    long countByOrgId(String orgId);

    long countByOrgIdAndStatus(String orgId, String status);
}
