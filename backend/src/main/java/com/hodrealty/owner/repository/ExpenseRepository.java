package com.hodrealty.owner.repository;

import com.hodrealty.owner.entity.Expense;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExpenseRepository extends MongoRepository<Expense, String> {
    List<Expense> findByOrgIdOrderByExpenseDateDesc(String orgId);
    List<Expense> findByPropertyIdOrderByExpenseDateDesc(String propertyId);
    List<Expense> findByOrgIdAndCategoryOrderByExpenseDateDesc(String orgId, String category);
    long countByOrgId(String orgId);
}
