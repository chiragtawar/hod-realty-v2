package com.hodrealty.owner.entity;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "report_schedules")
public class ReportSchedule {

    @Id
    private String id;

    @Indexed
    private String orgId;

    private String name;
    private String reportType;
    private String frequency = "MONTHLY"; // WEEKLY, MONTHLY, QUARTERLY, YEARLY
    private int dayOfWeek = 1; // 1=Monday..7=Sunday
    private int dayOfMonth = 1; // 1..28
    private String timeOfDay = "08:00"; // HH:mm in Asia/Kolkata
    private List<String> propertyIds = new ArrayList<>();
    private List<String> recipientIds = new ArrayList<>();
    private String attachmentFormat = "PDF"; // PDF, EXCEL
    private boolean active = true;
    private String lastExecutedDate; // YYYY-MM-DD
    private Instant nextRunAt;

    @CreatedDate
    private Instant createdAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getOrgId() { return orgId; }
    public void setOrgId(String orgId) { this.orgId = orgId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getReportType() { return reportType; }
    public void setReportType(String reportType) { this.reportType = reportType; }
    public String getFrequency() { return frequency; }
    public void setFrequency(String frequency) { this.frequency = frequency; }
    public int getDayOfWeek() { return dayOfWeek; }
    public void setDayOfWeek(int dayOfWeek) { this.dayOfWeek = dayOfWeek; }
    public int getDayOfMonth() { return dayOfMonth; }
    public void setDayOfMonth(int dayOfMonth) { this.dayOfMonth = dayOfMonth; }
    public String getTimeOfDay() { return timeOfDay; }
    public void setTimeOfDay(String timeOfDay) { this.timeOfDay = timeOfDay; }
    public List<String> getPropertyIds() { return propertyIds; }
    public void setPropertyIds(List<String> propertyIds) { this.propertyIds = propertyIds; }
    public List<String> getRecipientIds() { return recipientIds; }
    public void setRecipientIds(List<String> recipientIds) { this.recipientIds = recipientIds; }
    public String getAttachmentFormat() { return attachmentFormat; }
    public void setAttachmentFormat(String attachmentFormat) { this.attachmentFormat = attachmentFormat; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public String getLastExecutedDate() { return lastExecutedDate; }
    public void setLastExecutedDate(String lastExecutedDate) { this.lastExecutedDate = lastExecutedDate; }
    public Instant getNextRunAt() { return nextRunAt; }
    public void setNextRunAt(Instant nextRunAt) { this.nextRunAt = nextRunAt; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
