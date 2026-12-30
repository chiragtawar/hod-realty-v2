package com.hodrealty.security.dto;

import jakarta.validation.constraints.NotBlank;

public class OtpDto {

    public static class SendRequest {
        @NotBlank(message = "Mobile number or email is required")
        private String identifier;

        public String getIdentifier() {
            return identifier;
        }

        public void setIdentifier(String identifier) {
            this.identifier = identifier;
        }
    }

    public static class VerifyRequest {
        @NotBlank(message = "Mobile number or email is required")
        private String identifier;

        @NotBlank(message = "OTP is required")
        private String otp;

        public String getIdentifier() {
            return identifier;
        }

        public void setIdentifier(String identifier) {
            this.identifier = identifier;
        }

        public String getOtp() {
            return otp;
        }

        public void setOtp(String otp) {
            this.otp = otp;
        }
    }
}
