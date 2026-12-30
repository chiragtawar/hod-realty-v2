package com.hodrealty.owner.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "backup_configs")
public class BackupConfig {

    @Id
    private String id;

    @Indexed(unique = true)
    private String orgId;

    private boolean enabled = true;
    private String frequency = "WEEKLY"; // WEEKLY, DAILY
    private String dayOfWeek = "SUNDAY";
    private String timeOfDay = "02:00"; // Asia/Kolkata
    private List<String> recipients = new ArrayList<>();
    private int retentionCount = 4;
    private String deliveryPreference = "EMAIL_AND_LOCAL"; // EMAIL_AND_LOCAL, LOCAL_ONLY
    private Instant lastSuccessfulBackupAt;

    @LastModifiedDate
    private Instant updatedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getOrgId() { return orgId; }
    public void setOrgId(String orgId) { this.orgId = orgId; }
    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean enabled) { this.enabled = enabled; }
    public String getFrequency() { return frequency; }
    public void setFrequency(String frequency) { this.frequency = frequency; }
    public String getDayOfWeek() { return dayOfWeek; }
    public void setDayOfWeek(String dayOfWeek) { this.dayOfWeek = dayOfWeek; }
    public String getTimeOfDay() { return timeOfDay; }
    public void setTimeOfDay(String timeOfDay) { this.timeOfDay = timeOfDay; }
    public List<String> getRecipients() { return recipients; }
    public void setRecipients(List<String> recipients) { this.recipients = recipients; }
    public int getRetentionCount() { return retentionCount; }
    public void setRetentionCount(int retentionCount) { this.retentionCount = retentionCount; }
    public String getDeliveryPreference() { return deliveryPreference; }
    public void setDeliveryPreference(String deliveryPreference) { this.deliveryPreference = deliveryPreference; }
    public Instant getLastSuccessfulBackupAt() { return lastSuccessfulBackupAt; }
    public void setLastSuccessfulBackupAt(Instant lastSuccessfulBackupAt) { this.lastSuccessfulBackupAt = lastSuccessfulBackupAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
