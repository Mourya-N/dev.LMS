package com.lms.communityservice.service;

import com.lms.communityservice.dto.EventRequest;
import com.lms.communityservice.model.Event;
import com.lms.communityservice.repository.EventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class EventService {

    @Autowired
    private EventRepository eventRepository;

    @Transactional
    public Event createEvent(EventRequest request, String organizationId) {
        Event event = new Event();
        event.setName(request.getName());
        event.setDate(request.getDate());
        event.setDescription(request.getDescription());
        event.setOrganizationId(organizationId);
        return eventRepository.save(event);
    }

    @Transactional(readOnly = true)
    public List<Event> getEvents(String organizationId) {
        return eventRepository.findByOrganizationIdOrderByCreatedAtDesc(organizationId);
    }

    @Transactional
    public void deleteEvent(Long id, String organizationId) {
        Event e = eventRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Event not found"));
        if (!e.getOrganizationId().equals(organizationId)) {
            throw new SecurityException("Cannot delete event from another organization");
        }
        eventRepository.delete(e);
    }
}
