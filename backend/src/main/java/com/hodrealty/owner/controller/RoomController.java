package com.hodrealty.owner.controller;

import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.owner.dto.MeterReadingDto;
import com.hodrealty.owner.dto.PaymentCalendarDto;
import com.hodrealty.owner.dto.RoomDto;
import com.hodrealty.owner.entity.RoomMeter;
import com.hodrealty.owner.service.MeterReadingService;
import com.hodrealty.owner.service.PaymentService;
import com.hodrealty.owner.service.RoomService;
import com.hodrealty.security.context.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/owner/rooms")
@Tag(name = "Owner - Rooms", description = "Manage rooms, member-wise rent configuration, occupancy history, and meter readings")
public class RoomController {

    private final RoomService roomService;
    private final MeterReadingService meterReadingService;
    private final PaymentService paymentService;

    public RoomController(RoomService roomService, MeterReadingService meterReadingService, PaymentService paymentService) {
        this.roomService = roomService;
        this.meterReadingService = meterReadingService;
        this.paymentService = paymentService;
    }

    @GetMapping
    @Operation(summary = "Get all rooms with optional property filter and archive visibility")
    public ResponseEntity<ApiResponse<List<RoomDto>>> getRooms(
            @RequestParam(required = false) String propertyId,
            @RequestParam(defaultValue = "false") boolean showArchived,
            @AuthenticationPrincipal UserPrincipal principal) {
        List<RoomDto> rooms = roomService.getRooms(principal.getOrgId(), propertyId, showArchived);
        return ResponseEntity.ok(ApiResponse.ok(rooms));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get basic room info by ID")
    public ResponseEntity<ApiResponse<RoomDto>> getRoomById(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        RoomDto room = roomService.getRoomById(id, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok(room));
    }

    @GetMapping("/{id}/details")
    @Operation(summary = "Get comprehensive room details, occupancy history, and electricity reading history")
    public ResponseEntity<ApiResponse<RoomDto.DetailedRoomResponse>> getDetailedRoom(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        RoomDto.DetailedRoomResponse response = roomService.getDetailedRoom(id, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PostMapping
    @Operation(summary = "Create a new room (validates against subscription room quota)")
    public ResponseEntity<ApiResponse<RoomDto>> createRoom(
            @Valid @RequestBody RoomDto dto,
            @AuthenticationPrincipal UserPrincipal principal) {
        RoomDto room = roomService.createRoom(dto, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok("Room created successfully", room));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update room details and member-wise rent configuration")
    public ResponseEntity<ApiResponse<RoomDto>> updateRoom(
            @PathVariable String id,
            @Valid @RequestBody RoomDto dto,
            @AuthenticationPrincipal UserPrincipal principal) {
        RoomDto room = roomService.updateRoom(id, dto, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok("Room updated successfully", room));
    }

    @PutMapping("/{id}/archive")
    @Operation(summary = "Toggle archive status for a room")
    public ResponseEntity<ApiResponse<RoomDto>> toggleArchive(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        RoomDto room = roomService.toggleArchive(id, principal.getOrgId());
        String msg = room.isArchived() ? "Room archived successfully" : "Room restored successfully";
        return ResponseEntity.ok(ApiResponse.ok(msg, room));
    }

    @PostMapping("/{id}/replace-meter")
    @Operation(summary = "Replace faulty electricity sub-meter while preserving historical readings and dues")
    public ResponseEntity<ApiResponse<List<RoomMeter>>> replaceMeter(
            @PathVariable String id,
            @Valid @RequestBody MeterReadingDto.ReplaceMeterRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        List<RoomMeter> meters = meterReadingService.replaceMeter(principal.getOrgId(), id, req);
        return ResponseEntity.ok(ApiResponse.ok("Electricity meter replaced successfully", meters));
    }

    @GetMapping("/{id}/payment-calendar")
    @Operation(summary = "Get year-wise monthly payment calendar for a room")
    public ResponseEntity<ApiResponse<PaymentCalendarDto.CalendarResponse>> getPaymentCalendar(
            @PathVariable String id,
            @RequestParam(required = false) Integer year,
            @AuthenticationPrincipal UserPrincipal principal) {
        int targetYear = year != null ? year : java.time.LocalDate.now().getYear();
        PaymentCalendarDto.CalendarResponse cal = paymentService.getRoomPaymentCalendar(principal.getOrgId(), id, targetYear);
        return ResponseEntity.ok(ApiResponse.ok(cal));
    }
}
