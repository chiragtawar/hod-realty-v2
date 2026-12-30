package com.hodrealty.security.common;

import java.time.Instant;
import java.util.List;

public class ErrorResponse {
    private boolean success;
    private ErrorDetail error;

    public ErrorResponse() {
        this.success = false;
    }

    public ErrorResponse(String code, String message) {
        this.success = false;
        this.error = new ErrorDetail(code, message, null);
    }

    public ErrorResponse(String code, String message, List<String> details) {
        this.success = false;
        this.error = new ErrorDetail(code, message, details);
    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public ErrorDetail getError() {
        return error;
    }

    public void setError(ErrorDetail error) {
        this.error = error;
    }

    public static class ErrorDetail {
        private String code;
        private String message;
        private List<String> details;
        private Instant timestamp;

        public ErrorDetail() {
            this.timestamp = Instant.now();
        }

        public ErrorDetail(String code, String message, List<String> details) {
            this.code = code;
            this.message = message;
            this.details = details;
            this.timestamp = Instant.now();
        }

        public String getCode() {
            return code;
        }

        public void setCode(String code) {
            this.code = code;
        }

        public String getMessage() {
            return message;
        }

        public void setMessage(String message) {
            this.message = message;
        }

        public List<String> getDetails() {
            return details;
        }

        public void setDetails(List<String> details) {
            this.details = details;
        }

        public Instant getTimestamp() {
            return timestamp;
        }

        public void setTimestamp(Instant timestamp) {
            this.timestamp = timestamp;
        }
    }
}
