package com.hodrealty.owner.repository;

import com.hodrealty.owner.entity.Property;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PropertyRepository extends MongoRepository<Property, String> {

    List<Property> findByOrgId(String orgId);

    Optional<Property> findByIdAndOrgId(String id, String orgId);

    long countByOrgId(String orgId);
}
