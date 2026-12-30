package com.hodrealty.owner.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "report_executions")
public class ReportExecution {

    @Id
    private String id;

    @Indexed
    private String orgId;

    private String scheduleId;
    private String reportType;
    private List<String> propertyIds = new ArrayList<>();
    private String reportPeriodFrom;
    private String reportPeriodTo;
    private String triggerType; // MANUAL, SCHEDULED
    private String attachmentFormat;
    private List<String> recipients = new ArrayList<>();
    private List<RecipientDelivery> deliveryAttempts = new ArrayList<>();
    private Instant executionDate;
    private String generatedFileReference;
    private String status; // PENDING, PROCESSING, GENERATED, SENT, PARTIALLY_SENT, FAILED
    private String errorMessage;
    private int retryCount;
    private String initiatedBy;

    public static class RecipientDelivery {
        private String email;
        private String status; // ACCEPTED_BY_SMTP, FAILED, DISABLED, SKIPPED
        private String errorMessage;
        private Instant attemptedAt;

        public RecipientDelivery() {}
        public RecipientDelivery(String email, String status, String errorMessage) {
            this.email = email;
            this.status = status;
            this.errorMessage = errorMessage;
            this.attemptedAt = Instant.now();
        }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getErrorMessage() { return errorMessage; }
        public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }
        public Instant getAttemptedAt() { return attemptedAt; }
        public void setAttemptedAt(Instant attemptedAt) { this.attemptedAt = attemptedAt; }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getOrgId() { return orgId; }
    public void setOrgId(String orgId) { this.orgId = orgId; }
    public String getScheduleId() { return scheduleId; }
    public void setScheduleId(String scheduleId) { this.scheduleId = scheduleId; }
    public String getReportType() { return reportType; }
    public void setReportType(String reportType) { this.reportType = reportType; }
    public List<String> getPropertyIds() { return propertyIds; }
    public void setPropertyIds(List<String> propertyIds) { this.propertyIds = propertyIds; }
    public String getReportPeriodFrom() { return reportPeriodFrom; }
    public void setReportPeriodFrom(String reportPeriodFrom) { this.reportPeriodFrom = reportPeriodFrom; }
    public String getReportPeriodTo() { return reportPeriodTo; }
    public void setReportPeriodTo(String reportPeriodTo) { this.reportPeriodTo = reportPeriodTo; }
    public String getTriggerType() { return triggerType; }
    public void setTriggerType(String triggerType) { this.triggerType = triggerType; }
    public String getAttachmentFormat() { return attachmentFormat; }
    public void setAttachmentFormat(String attachmentFormat) { this.attachmentFormat = attachmentFormat; }
    public List<String> getRecipients() { return recipients; }
    public void setRecipients(List<String> recipients) { this.recipients = recipients; }
    public List<RecipientDelivery> getDeliveryAttempts() { return deliveryAttempts; }
    public void setDeliveryAttempts(List<RecipientDelivery> deliveryAttempts) { this.deliveryAttempts = deliveryAttempts; }
    public Instant getExecutionDate() { return executionDate; }
    public void setExecutionDate(Instant executionDate) { this.executionDate = executionDate; }
    public String getGeneratedFileReference() { return generatedFileReference; }
    public void setGeneratedFileReference(String generatedFileReference) { this.generatedFileReference = generatedFileReference; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }
    public int getRetryCount() { return retryCount; }
    public void setRetryCount(int retryCount) { this.retryCount = retryCount; }
    public String getInitiatedBy() { return initiatedBy; }
    public void setInitiatedBy(String initiatedBy) { this.initiatedBy = initiatedBy; }
}
