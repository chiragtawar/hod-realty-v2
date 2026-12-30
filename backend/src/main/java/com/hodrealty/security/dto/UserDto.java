package com.hodrealty.security.dto;

import com.hodrealty.security.entity.User;

public class UserDto {
    private String id;
    private String orgId;
    private String email;
    private String fullName;
    private String phone;
    private String role;
    private boolean active;
    private String themeKey = "classic";
    private String appearanceMode = "LIGHT";

    public UserDto() {
    }

    public UserDto(User user) {
        this.id = user.getId();
        this.orgId = user.getOrgId();
        this.email = user.getEmail();
        this.fullName = user.getFullName();
        this.phone = user.getPhone();
        this.role = user.getRole();
        this.active = user.isActive();
        this.themeKey = user.getThemeKey() != null ? user.getThemeKey() : "classic";
        this.appearanceMode = user.getAppearanceMode() != null ? user.getAppearanceMode() : "LIGHT";
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getOrgId() {
        return orgId;
    }

    public void setOrgId(String orgId) {
        this.orgId = orgId;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public String getThemeKey() { return themeKey; }
    public void setThemeKey(String themeKey) { this.themeKey = themeKey; }
    public String getAppearanceMode() { return appearanceMode; }
    public void setAppearanceMode(String appearanceMode) { this.appearanceMode = appearanceMode; }
}
