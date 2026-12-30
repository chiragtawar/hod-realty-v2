package com.hodrealty.owner.controller;

import com.hodrealty.owner.entity.BackupConfig;
import com.hodrealty.owner.entity.BackupExecution;
import com.hodrealty.owner.service.BackupService;
import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.security.context.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/owner/backup")
@PreAuthorize("hasRole('OWNER')")
@Tag(name = "Owner - Database Backup", description = "Encrypted MongoDB backup configuration, manual triggers, and history")
public class BackupController {

    private final BackupService backupService;

    public BackupController(BackupService backupService) {
        this.backupService = backupService;
    }

    @GetMapping("/config")
    @Operation(summary = "Get database backup configuration")
    public ResponseEntity<ApiResponse<BackupConfig>> getConfig(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(backupService.getOrCreateConfig(principal.getOrgId())));
    }

    @PutMapping("/config")
    @Operation(summary = "Update database backup schedule and recipients")
    public ResponseEntity<ApiResponse<BackupConfig>> updateConfig(
            @RequestBody BackupConfig req,
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Backup configuration saved",
                backupService.saveConfig(principal.getOrgId(), req)));
    }

    @PostMapping("/run")
    @Operation(summary = "Execute an encrypted MongoDB backup immediately")
    public ResponseEntity<ApiResponse<BackupExecution>> runBackupNow(
            @AuthenticationPrincipal UserPrincipal principal) {
        BackupExecution exec = backupService.executeBackup(principal.getOrgId(), "MANUAL", principal.getUsername());
        return ResponseEntity.ok(ApiResponse.ok("Backup " + exec.getBackupStatus(), exec));
    }

    @GetMapping("/history")
    @Operation(summary = "List backup execution history")
    public ResponseEntity<ApiResponse<List<BackupExecution>>> getHistory(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(ApiResponse.ok(backupService.listHistory(principal.getOrgId())));
    }

    @GetMapping("/latest/download")
    @Operation(summary = "Download latest encrypted backup archive")
    public ResponseEntity<byte[]> downloadLatest(@AuthenticationPrincipal UserPrincipal principal) {
        BackupExecution latest = backupService.getLatestCompletedBackup(principal.getOrgId());
        byte[] bytes = backupService.getLatestBackupBytes(principal.getOrgId());
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + latest.getFileName() + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(bytes);
    }

    @PostMapping("/latest/send")
    @Operation(summary = "Email latest encrypted backup archive to configured recipients")
    public ResponseEntity<ApiResponse<BackupExecution>> sendLatest(
            @AuthenticationPrincipal UserPrincipal principal) {
        BackupExecution exec = backupService.sendLatestBackup(principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok("Backup email status: " + exec.getEmailStatus(), exec));
    }
}
