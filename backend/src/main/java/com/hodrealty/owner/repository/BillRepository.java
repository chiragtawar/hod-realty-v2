package com.hodrealty.owner.repository;

import com.hodrealty.owner.entity.Bill;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BillRepository extends MongoRepository<Bill, String> {
    List<Bill> findByOrgIdOrderByDueDateDesc(String orgId);
    List<Bill> findByOrgIdAndStatusOrderByDueDateDesc(String orgId, String status);
    List<Bill> findByTenantIdOrderByDueDateDesc(String tenantId);
    List<Bill> findByTenantIdInOrderByDueDateDesc(List<String> tenantIds);
    List<Bill> findByTenantIdAndStatusInOrderByDueDateAsc(String tenantId, List<String> statuses);
    List<Bill> findByOrgIdAndRoomIdOrderByDueDateDesc(String orgId, String roomId);
    Optional<Bill> findByOrgIdAndInvoiceNumber(String orgId, String invoiceNumber);
    long countByOrgId(String orgId);
    long countByOrgIdAndStatus(String orgId, String status);
}
