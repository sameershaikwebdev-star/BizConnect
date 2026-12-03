package com.bizconnect.backend.service;

import com.bizconnect.backend.dto.NotificationResponse;

import java.util.List;

public interface NotificationService {

    List<NotificationResponse> getNotifications(
            Long userId
    );

    void markAsRead(
            Long notificationId,
            Long userId
    );

    void markAllAsRead(
            Long userId
    );

    void deleteNotification(
            Long notificationId,
            Long userId
    );

    void createNotification(
            Long userId,
            String type,
            String title,
            String message
    );
}