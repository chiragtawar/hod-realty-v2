package com.hodrealty.owner.dto;

import jakarta.validation.constraints.NotBlank;

public class ComplaintDto {

    public static class Request {
        private String tenantId;
        @NotBlank(message = "Title is required")
        private String title;
        @NotBlank(message = "Description is required")
        private String description;
        private String category = "GENERAL";
        private String priority = "MEDIUM";

        public String getTenantId() { return tenantId; }
        public void setTenantId(String tenantId) { this.tenantId = tenantId; }
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }
        public String getPriority() { return priority; }
        public void setPriority(String priority) { this.priority = priority; }
    }

    public static class StatusUpdateRequest {
        @NotBlank(message = "Status is required (OPEN, IN_PROGRESS, RESOLVED, CLOSED)")
        private String status;
        private String resolutionNotes;

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getResolutionNotes() { return resolutionNotes; }
        public void setResolutionNotes(String resolutionNotes) { this.resolutionNotes = resolutionNotes; }
    }
}
