package com.lms.communityservice.controller;

import com.lms.communityservice.dto.EventRequest;
import com.lms.communityservice.model.Event;
import com.lms.communityservice.service.EventService;
import com.lms.communityservice.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/community/events")
public class EventController {

    @Autowired
    private EventService eventService;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping
    public ResponseEntity<Event> createEvent(
            @RequestBody EventRequest request,
            @RequestHeader("Authorization") String token) {
        String orgId = jwtUtil.extractOrgId(token);
        Event event = eventService.createEvent(request, orgId);
        return ResponseEntity.ok(event);
    }

    @GetMapping
    public ResponseEntity<List<Event>> getEvents(
            @RequestHeader("Authorization") String token) {
        String orgId = jwtUtil.extractOrgId(token);
        List<Event> list = eventService.getEvents(orgId);
        return ResponseEntity.ok(list);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteEvent(
            @PathVariable("id") Long id,
            @RequestHeader("Authorization") String token) {
        String orgId = jwtUtil.extractOrgId(token);
        eventService.deleteEvent(id, orgId);
        return ResponseEntity.noContent().build();
    }
}
