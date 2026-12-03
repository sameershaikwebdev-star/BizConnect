package com.bizconnect.backend.service;

import com.bizconnect.backend.dto.NotificationResponse;
import com.bizconnect.backend.entity.Notification;
import com.bizconnect.backend.entity.User;
import com.bizconnect.backend.repository.NotificationRepository;
import com.bizconnect.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl
        implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    @Override
    public List<NotificationResponse> getNotifications(
            Long userId
    ) {

        User user = getUser(userId);

        return notificationRepository
                .findByUserOrderByCreatedAtDesc(user)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Override
    public void markAsRead(
            Long notificationId,
            Long userId
    ) {

        Notification notification =
                getNotification(notificationId);

        verifyOwner(notification, userId);

        notification.setRead(true);

        notificationRepository.save(notification);
    }

    @Override
    public void markAllAsRead(
            Long userId
    ) {

        User user = getUser(userId);

        List<Notification> notifications =
                notificationRepository
                        .findByUserOrderByCreatedAtDesc(user);

        notifications.forEach(
                notification ->
                        notification.setRead(true)
        );

        notificationRepository.saveAll(
                notifications
        );
    }

    @Override
    public void deleteNotification(
            Long notificationId,
            Long userId
    ) {

        Notification notification =
                getNotification(notificationId);

        verifyOwner(notification, userId);

        notificationRepository.delete(notification);
    }

    @Override
    public void createNotification(
            Long userId,
            String type,
            String title,
            String message
    ) {

        User user = getUser(userId);

        Notification notification =
                Notification.builder()
                        .user(user)
                        .type(type)
                        .title(title)
                        .message(message)
                        .read(false)
                        .createdAt(LocalDateTime.now())
                        .build();

        notificationRepository.save(
                notification
        );
    }

    private User getUser(Long userId) {

        return userRepository
                .findById(userId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "User not found"
                        )
                );
    }

    private Notification getNotification(
            Long notificationId
    ) {

        return notificationRepository
                .findById(notificationId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Notification not found"
                        )
                );
    }

    private void verifyOwner(
            Notification notification,
            Long userId
    ) {

        if (!notification.getUser()
                .getId()
                .equals(userId)) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot access this notification"
            );
        }
    }

    private NotificationResponse toResponse(
            Notification notification
    ) {

        return NotificationResponse.builder()
                .id(notification.getId())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .type(notification.getType())
                .read(notification.isRead())
                .createdAt(notification.getCreatedAt())
                .build();
    }
}