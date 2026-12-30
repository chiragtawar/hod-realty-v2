package com.hodrealty.owner.repository;

import com.hodrealty.owner.entity.Payment;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends MongoRepository<Payment, String> {
    List<Payment> findByOrgIdOrderByPaymentDateDesc(String orgId);
    List<Payment> findByTenantIdOrderByPaymentDateDesc(String tenantId);
    List<Payment> findByTenantIdInOrderByPaymentDateDesc(List<String> tenantIds);
    List<Payment> findByOrgIdAndRoomIdOrderByPaymentDateDesc(String orgId, String roomId);
    Optional<Payment> findByIdAndOrgId(String id, String orgId);
    Optional<Payment> findByOrgIdAndReceiptNumber(String orgId, String receiptNumber);
    Optional<Payment> findByReceiptNumber(String receiptNumber);
    Optional<Payment> findByOrgIdAndIdempotencyKey(String orgId, String idempotencyKey);
    long countByOrgId(String orgId);
}
