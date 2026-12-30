package com.hodrealty.security.repository;

import com.hodrealty.security.entity.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends MongoRepository<User, String> {

    Optional<User> findByEmail(String email);

    Optional<User> findByPhone(String phone);

    Optional<User> findByOrgIdAndEmail(String orgId, String email);

    List<User> findByOrgId(String orgId);

    List<User> findByOrgIdAndRole(String orgId, String role);
}
