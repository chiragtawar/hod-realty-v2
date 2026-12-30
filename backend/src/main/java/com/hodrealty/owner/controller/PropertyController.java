package com.hodrealty.owner.controller;

import com.hodrealty.security.common.ApiResponse;
import com.hodrealty.owner.dto.PropertyDto;
import com.hodrealty.owner.service.PropertyService;
import com.hodrealty.security.context.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/owner/properties")
@Tag(name = "Owner - Properties", description = "Manage PGs, shops, floor-wise configuration, and automatic room creation")
public class PropertyController {

    private final PropertyService propertyService;

    public PropertyController(PropertyService propertyService) {
        this.propertyService = propertyService;
    }

    @GetMapping
    @Operation(summary = "Get all properties for the current organization")
    public ResponseEntity<ApiResponse<List<PropertyDto>>> getProperties(
            @AuthenticationPrincipal UserPrincipal principal) {
        List<PropertyDto> properties = propertyService.getProperties(principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok(properties));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get property details by ID")
    public ResponseEntity<ApiResponse<PropertyDto>> getPropertyById(
            @PathVariable String id,
            @AuthenticationPrincipal UserPrincipal principal) {
        PropertyDto property = propertyService.getPropertyById(id, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok(property));
    }

    @PostMapping
    @Operation(summary = "Create a new property")
    public ResponseEntity<ApiResponse<PropertyDto>> createProperty(
            @Valid @RequestBody PropertyDto dto,
            @AuthenticationPrincipal UserPrincipal principal) {
        PropertyDto property = propertyService.createProperty(dto, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok("Property created successfully", property));
    }

    @PostMapping("/with-rooms")
    @Operation(summary = "Create property with configured floors and automatic bulk room generation")
    public ResponseEntity<ApiResponse<PropertyDto.CreatePropertyWithRoomsResponse>> createPropertyWithRooms(
            @Valid @RequestBody PropertyDto.CreatePropertyWithRoomsRequest req,
            @AuthenticationPrincipal UserPrincipal principal) {
        PropertyDto.CreatePropertyWithRoomsResponse response = propertyService.createPropertyWithRooms(req, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok("Property and rooms created successfully", response));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an existing property and optionally add new floors or rooms")
    public ResponseEntity<ApiResponse<PropertyDto>> updateProperty(
            @PathVariable String id,
            @Valid @RequestBody PropertyDto dto,
            @AuthenticationPrincipal UserPrincipal principal) {
        PropertyDto property = propertyService.updateProperty(id, dto, principal.getOrgId());
        return ResponseEntity.ok(ApiResponse.ok("Property updated successfully", property));
    }
}
