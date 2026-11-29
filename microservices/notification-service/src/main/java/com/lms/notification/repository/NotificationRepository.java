package com.lms.notification.repository;
import com.lms.notification.entity.Notification;
import com.lms.notification.entity.enums.NotificationStatus;
import com.lms.notification.entity.enums.UserType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    // Get all notifications by user
    List<Notification> findTop50ByUserIdAndUserTypeOrderByCreatedAtDesc(Long userId, UserType userType);
    List<Notification> findTop50ByInstituteCodeOrderByCreatedAtDesc(String instituteCode);

    // Get pending notifications
    List<Notification> findByStatusOrderByCreatedAtAsc(NotificationStatus status);

    // Paginated status search for scheduler
    Page<Notification> findByStatus(NotificationStatus status, Pageable pageable);

    @Modifying
    @Transactional
    @Query("UPDATE Notification n SET n.isRead = true WHERE n.userId = :userId AND n.userType = :userType AND n.isRead = false")
    void markAllAsRead(@Param("userId") Long userId, @Param("userType") UserType userType);

    @Modifying
    @Transactional
    @Query("UPDATE Notification n SET n.isRead = true WHERE n.instituteCode = :instituteCode AND n.isRead = false")
    void markAllAsReadByInstituteCode(@Param("instituteCode") String instituteCode);

    @Query("SELECT n FROM Notification n WHERE " +
           "(n.email = :emailOrId AND n.userType = :userType) OR " +
           "(n.userId = :userId AND n.userType = :userType) OR " +
           "(n.userId IS NULL AND :instituteCode IS NOT NULL AND n.instituteCode = :instituteCode AND n.userType = :userType) " +
           "ORDER BY n.createdAt DESC")
    List<Notification> findTop50ForUser(
            @Param("emailOrId") String emailOrId,
            @Param("userId") Long userId,
            @Param("userType") UserType userType,
            @Param("instituteCode") String instituteCode);

    @Modifying
    @Transactional
    @Query("UPDATE Notification n SET n.isRead = true WHERE " +
           "((n.email = :emailOrId AND n.userType = :userType) OR " +
           "(n.userId = :userId AND n.userType = :userType) OR " +
           "(n.userId IS NULL AND :instituteCode IS NOT NULL AND n.instituteCode = :instituteCode AND n.userType = :userType)) " +
           "AND n.isRead = false")
    void markAllAsReadForUser(
            @Param("emailOrId") String emailOrId,
            @Param("userId") Long userId,
            @Param("userType") UserType userType,
            @Param("instituteCode") String instituteCode);

    @Modifying
    @Transactional
    @Query("DELETE FROM Notification n WHERE " +
           "(n.email = :emailOrId AND n.userType = :userType) OR " +
           "(n.userId = :userId AND n.userType = :userType) OR " +
           "(n.userId IS NULL AND :instituteCode IS NOT NULL AND n.instituteCode = :instituteCode AND n.userType = :userType)")
    void clearAllNotificationsForUser(
            @Param("emailOrId") String emailOrId,
            @Param("userId") Long userId,
            @Param("userType") UserType userType,
            @Param("instituteCode") String instituteCode);
}
