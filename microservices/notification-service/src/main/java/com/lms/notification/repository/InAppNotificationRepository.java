package com.lms.notification.repository;

import com.lms.notification.entity.InAppNotification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface InAppNotificationRepository extends JpaRepository<InAppNotification, Long> {

    Page<InAppNotification> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    Page<InAppNotification> findByUserIdAndIsReadOrderByCreatedAtDesc(Long userId, boolean isRead, Pageable pageable);

    boolean existsByUserIdAndTypeAndReferenceIdAndTitle(Long userId, com.lms.notification.entity.enums.InAppNotificationType type, Long referenceId, String title);

    @Query("SELECT COUNT(n) FROM InAppNotification n WHERE n.userId = :userId AND n.isRead = false")
    long countUnreadByUserId(@Param("userId") Long userId);

    @Modifying
    @Query("UPDATE InAppNotification n SET n.isRead = true WHERE n.userId = :userId AND n.isRead = false")
    int markAllAsReadForUser(@Param("userId") Long userId);

    @Modifying
    @Query("DELETE FROM InAppNotification n WHERE n.userId = :userId")
    void deleteByUserId(@Param("userId") Long userId);
}
