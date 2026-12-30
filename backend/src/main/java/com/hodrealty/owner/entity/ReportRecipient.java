package com.hodrealty.owner.entity;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "report_recipients")
@CompoundIndex(name = "org_email_idx", def = "{'orgId': 1, 'email': 1}", unique = true)
public class ReportRecipient {

    @Id
    private String id;

    @Indexed
    private String orgId;

    private String name;
    private String email;
    private boolean active = true;
    private List<String> propertyIds = new ArrayList<>(); // empty = all org properties
    private List<String> allowedReportTypes = new ArrayList<>(); // empty = all report types
    private String frequency = "MONTHLY"; // DAILY, WEEKLY, MONTHLY, QUARTERLY, YEARLY

    @CreatedDate
    private Instant createdAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getOrgId() { return orgId; }
    public void setOrgId(String orgId) { this.orgId = orgId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public List<String> getPropertyIds() { return propertyIds; }
    public void setPropertyIds(List<String> propertyIds) { this.propertyIds = propertyIds; }
    public List<String> getAllowedReportTypes() { return allowedReportTypes; }
    public void setAllowedReportTypes(List<String> allowedReportTypes) { this.allowedReportTypes = allowedReportTypes; }
    public String getFrequency() { return frequency; }
    public void setFrequency(String frequency) { this.frequency = frequency; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
