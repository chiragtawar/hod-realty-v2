package com.hodrealty.owner.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

@Document(collection = "notification_settings")
public class NotificationSettings {

    @Id
    private String id;

    @Indexed(unique = true)
    private String orgId;

    private boolean remindersEnabled = true;
    private boolean remind3DaysBefore = true;
    private boolean remindOnDueDate = true;
    private boolean remind3DaysAfter = true;
    private boolean remind7DaysAfter = true;
    private boolean emailRemindersEnabled = true;
    private boolean pushRemindersEnabled = true;
    private String lastReminderRunDate; // YYYY-MM-DD

    private Map<String, PropertyOverride> propertyOverrides = new HashMap<>();

    @LastModifiedDate
    private Instant updatedAt;

    public static class PropertyOverride {
        private boolean enabled = true;
        private boolean remind3DaysBefore = true;
        private boolean remindOnDueDate = true;
        private boolean remind3DaysAfter = true;
        private boolean remind7DaysAfter = true;

        public boolean isEnabled() { return enabled; }
        public void setEnabled(boolean enabled) { this.enabled = enabled; }
        public boolean isRemind3DaysBefore() { return remind3DaysBefore; }
        public void setRemind3DaysBefore(boolean remind3DaysBefore) { this.remind3DaysBefore = remind3DaysBefore; }
        public boolean isRemindOnDueDate() { return remindOnDueDate; }
        public void setRemindOnDueDate(boolean remindOnDueDate) { this.remindOnDueDate = remindOnDueDate; }
        public boolean isRemind3DaysAfter() { return remind3DaysAfter; }
        public void setRemind3DaysAfter(boolean remind3DaysAfter) { this.remind3DaysAfter = remind3DaysAfter; }
        public boolean isRemind7DaysAfter() { return remind7DaysAfter; }
        public void setRemind7DaysAfter(boolean remind7DaysAfter) { this.remind7DaysAfter = remind7DaysAfter; }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getOrgId() { return orgId; }
    public void setOrgId(String orgId) { this.orgId = orgId; }
    public boolean isRemindersEnabled() { return remindersEnabled; }
    public void setRemindersEnabled(boolean remindersEnabled) { this.remindersEnabled = remindersEnabled; }
    public boolean isRemind3DaysBefore() { return remind3DaysBefore; }
    public void setRemind3DaysBefore(boolean remind3DaysBefore) { this.remind3DaysBefore = remind3DaysBefore; }
    public boolean isRemindOnDueDate() { return remindOnDueDate; }
    public void setRemindOnDueDate(boolean remindOnDueDate) { this.remindOnDueDate = remindOnDueDate; }
    public boolean isRemind3DaysAfter() { return remind3DaysAfter; }
    public void setRemind3DaysAfter(boolean remind3DaysAfter) { this.remind3DaysAfter = remind3DaysAfter; }
    public boolean isRemind7DaysAfter() { return remind7DaysAfter; }
    public void setRemind7DaysAfter(boolean remind7DaysAfter) { this.remind7DaysAfter = remind7DaysAfter; }
    public boolean isEmailRemindersEnabled() { return emailRemindersEnabled; }
    public void setEmailRemindersEnabled(boolean emailRemindersEnabled) { this.emailRemindersEnabled = emailRemindersEnabled; }
    public boolean isPushRemindersEnabled() { return pushRemindersEnabled; }
    public void setPushRemindersEnabled(boolean pushRemindersEnabled) { this.pushRemindersEnabled = pushRemindersEnabled; }
    public String getLastReminderRunDate() { return lastReminderRunDate; }
    public void setLastReminderRunDate(String lastReminderRunDate) { this.lastReminderRunDate = lastReminderRunDate; }
    public Map<String, PropertyOverride> getPropertyOverrides() { return propertyOverrides; }
    public void setPropertyOverrides(Map<String, PropertyOverride> propertyOverrides) { this.propertyOverrides = propertyOverrides; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
