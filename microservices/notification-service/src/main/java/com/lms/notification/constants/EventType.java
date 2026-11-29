package com.lms.notification.constants;

import lombok.Data;
import lombok.*;

@Data
@Getter
@Setter
public class EventType {


//    public static final String ADMIN_LOGIN_INVITATION = "ADMIN_INVITE";
    // =========================
    // 👤 AUTH EVENTS
    // =========================
    public static final String STUDENT_REGISTERED = "STUDENT_REGISTERED";
    public static final String STAFF_REGISTERED = "STAFF_REGISTERED";

    public static final String STUDENT_LOGIN = "STUDENT_LOGIN";
    public static final String STAFF_LOGIN = "STAFF_LOGIN";

    // =========================
    // 📚 ACADEMIC EVENTS
    // =========================
    public static final String EXAM_SCHEDULED = "EXAM_SCHEDULED";
    public static final String EXAM_RESULT_PUBLISHED = "EXAM_RESULT_PUBLISHED";

    public static final String ASSIGNMENT_CREATED = "ASSIGNMENT_CREATED";
    public static final String ASSIGNMENT_DUE = "ASSIGNMENT_DUE";

    public static final String ATTENDANCE_LOW = "ATTENDANCE_LOW";

    // =========================
    // 💰 FEES
    // =========================
    public static final String FEE_DUE = "FEE_DUE";
    public static final String FEE_PAID = "FEE_PAID";

    // =========================
    // 🏫 SCHOOL EVENTS
    // =========================
    public static final String HOLIDAY_ANNOUNCED = "HOLIDAY_ANNOUNCED";
    public static final String EVENT_NOTIFICATION = "EVENT_NOTIFICATION";
    public static final String TIMETABLE_CHANGED = "TIMETABLE_CHANGED";

    // =========================
    // 🚨 SYSTEM
    // =========================
    public static final String SYSTEM_ALERT = "SYSTEM_ALERT";
    public static final String EMERGENCY_ALERT = "EMERGENCY_ALERT";


}
