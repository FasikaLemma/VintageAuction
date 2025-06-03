package com.auction.labProject.repository;

import com.auction.labProject.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Integer> {
    List<Notification> findByUserId(Integer userId);
    boolean existsByUserIdAndTitleAndMessage(Integer userId, String title, String message);
    List<Notification> findByUserIdAndIsReadFalse(Integer userId);
}
