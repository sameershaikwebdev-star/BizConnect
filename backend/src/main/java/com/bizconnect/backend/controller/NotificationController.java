package com.bizconnect.backend.controller;

import com.bizconnect.backend.dto.NotificationResponse;
import com.bizconnect.backend.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@CrossOrigin(origins = "${app.frontend-origin:http://localhost:5173}")
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<List<NotificationResponse>>
    getNotifications(
            @RequestParam Long userId
    ) {

        return ResponseEntity.ok(
                notificationService
                        .getNotifications(userId)
        );
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(
            @PathVariable Long id,
            @RequestParam Long userId
    ) {

        notificationService.markAsRead(
                id,
                userId
        );

        return ResponseEntity.ok().build();
    }

    @PutMapping("/read-all")
    public ResponseEntity<Void> markAllAsRead(
            @RequestParam Long userId
    ) {

        notificationService.markAllAsRead(
                userId
        );

        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNotification(
            @PathVariable Long id,
            @RequestParam Long userId
    ) {

        notificationService.deleteNotification(
                id,
                userId
        );

        return ResponseEntity.noContent().build();
    }
}