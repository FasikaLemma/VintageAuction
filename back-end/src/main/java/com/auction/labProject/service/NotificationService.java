package com.auction.labProject.service;


import com.auction.labProject.dto.NotificationDTO;
import com.auction.labProject.entity.Notification;
import com.auction.labProject.repository.NotificationRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;
@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public NotificationDTO createNotification(Integer userId, String title, String message, String link) {
        Notification notification = new Notification();
        notification.setUserId(userId);
        notification.setTitle(title);
        notification.setMessage(message);
        notification.setLink(link);
        notification.setIsRead(false);

        Notification saved = notificationRepository.save(notification);
        return saved.toDTO();
    }

    public List<NotificationDTO> getNotificationsByUserId(Integer userId) {
        // Only fetch unread notifications
        List<Notification> notifications = notificationRepository.findByUserIdAndIsReadFalse(userId);
        return notifications.stream()
                .map(Notification::toDTO)
                .collect(Collectors.toList());
    }


    public boolean existsNotification(Integer userId, String title, String message) {
        return notificationRepository.existsByUserIdAndTitleAndMessage(userId, title, message);
    }

}
