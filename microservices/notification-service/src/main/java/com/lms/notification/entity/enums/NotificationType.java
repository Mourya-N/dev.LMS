package com.lms.notification.entity.enums;

public enum NotificationType {


//    ADMIN LOGIN invitaion
    ADMIN_LOGIN_INVITE,

    // =========================
    // 👤 AUTH EVENTS (NEW ADDITION)
    // =========================
    STUDENT_REGISTERED,
    STAFF_REGISTERED,

    STUDENT_LOGIN,
    STAFF_LOGIN,
    ADMIN_LOGIN,

    PASSWORD_RESET,

    // =========================
    // 📚 ACADEMIC EVENTS
    // =========================
    ASSIGNMENT_CREATED,
    ASSIGNMENT_DUE,
    ASSIGNMENT_SUBMITTED,

    EXAM_SCHEDULED,
    EXAM_RESULT_PUBLISHED,

    MARKS_UPDATED,
    ATTENDANCE_LOW,
    STUDENT_ABSENT,
    PTM_FEEDBACK,

    // =========================
    // 💰 FEE EVENTS
    // =========================
    FEE_DUE,
    FEE_PAID,
    FEE_LATE_FINE,
    FEE_ASSIGNED,
    FEE_DUE_WITH_FINE,

    // =========================
    // 🏫 SCHOOL EVENTS
    // =========================
    HOLIDAY_ANNOUNCED,
    EVENT_NOTIFICATION,
    CLASS_UPDATED,
    TIMETABLE_CHANGED,
    STUDENT_STATUS_UPDATED,

    // =========================
    // 👨‍🏫 STAFF EVENTS
    // =========================
    LEAVE_APPROVED,
    LEAVE_REJECTED,
    NEW_CLASS_ASSIGNED,
    STAFF_ABSENT,
    STAFF_LATE,
    STAFF_STATUS_UPDATED,
    STAFF_PROFILE_UPDATED,
    STAFF_WELCOME_BATCH,

    // =========================
    // 🚨 SYSTEM EVENTS
    // =========================
    SYSTEM_ALERT,
    EMERGENCY_ALERT,
    DISCIPLINE_ALERT,

    // =========================
    // 📦 BULK / GENERAL EVENTS
    // =========================
    BULK_NOTIFICATION,

    SALARY_CREDITED,
    ORG_CREATED,
    WELCOME_BATCH,
    SUPER_ADMIN_PASSWORD_CHANGE,
    COURSE_ADDED,
    LIVE_CLASS_STARTED,
    CERTIFICATE_GENERATED,
    ANNOUNCEMENT_CREATED,
    MESSAGE_CREATED,
    JOB_CREATED
}
