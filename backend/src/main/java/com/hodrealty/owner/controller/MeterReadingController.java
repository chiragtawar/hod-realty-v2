package com.hodrealty.owner.controller;

import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.owner.dto.MeterReadingDto;
import com.hodrealty.owner.entity.MeterReading;
import com.hodrealty.owner.service.MeterReadingService;
import com.hodrealty.security.context.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/owner/meter-readings")
@Tag(name = "Owner - Meter Readings", description = "Sub-meter logs and postpaid electricity calculations")
public class MeterReadingController {

    private final MeterReadingService meterReadingService;

    public MeterReadingController(MeterReadingService meterReadingService) {
        this.meterReadingService = meterReadingService;
    }

    @PostMapping
    @Operation(summary = "Record a new meter reading and calculate units consumed")
    public ResponseEntity<ApiResponse<MeterReading>> recordReading(
            @Valid @RequestBody MeterReadingDto.Request req,
            @AuthenticationPrincipal UserPrincipal principal) {
        MeterReading reading = meterReadingService.recordReading(req, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok("Meter reading recorded successfully", reading));
    }

    @GetMapping
    @Operation(summary = "List all meter readings for the organization")
    public ResponseEntity<ApiResponse<List<MeterReading>>> listReadings(
            @RequestParam(required = false) String roomId,
            @AuthenticationPrincipal UserPrincipal principal) {
        List<MeterReading> readings = (roomId != null && !roomId.isBlank())
                ? meterReadingService.listReadingsByRoom(principal.getOrgId(), roomId)
                : meterReadingService.listReadings(principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok(readings));
    }

    @GetMapping("/previous/{roomId}")
    @Operation(summary = "Get previous reading and tenant info for a specific room")
    public ResponseEntity<ApiResponse<MeterReadingDto.PreviousResponse>> getPreviousReading(
            @PathVariable String roomId) {
        MeterReadingDto.PreviousResponse response = meterReadingService.getPreviousReading(roomId);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }
}
