import axiosInstance from "../utils/axiosInstance";

/**
 * Helper to construct common headers such as X-Institute-Code
 */
const getHeaders = (instituteCode) => {
  const headers = {};
  if (instituteCode) {
    headers["X-Institute-Code"] = instituteCode;
  }
  return headers;
};

// ==========================================
// 1. ROUTER & DIRECT NOTIFICATION APIs
// Mapped to /notification (singular base path via gateway)
// ==========================================

/**
 * Routes a notification to appropriate channels using router service logic
 * @param {Object} dto - NotificationRequestDTO
 * @param {string} instituteCode - X-Institute-Code header
 */
export const routeNotification = (dto, instituteCode) => {
  return axiosInstance.post("/notification/route", dto, {
    headers: getHeaders(instituteCode),
  });
};

/**
 * Routes an admin login/invite notification
 * @param {Object} dto - AdminInviteRequestDTO
 * @param {string} instituteCode - X-Institute-Code header
 */
export const routeAdminInviteNotification = (dto, instituteCode) => {
  return axiosInstance.post("/notification/adminroute", dto, {
    headers: getHeaders(instituteCode),
  });
};

/**
 * Directly sends an admin invitation email without routing
 * @param {Object} dto - AdminInviteRequestDTO
 * @param {string} instituteCode - X-Institute-Code header
 */
export const sendAdminInviteDirect = (dto, instituteCode) => {
  return axiosInstance.post("/notification/admin-invite", dto, {
    headers: getHeaders(instituteCode),
  });
};

/**
 * Directly sends a notification bypassing router service logic
 * @param {Object} dto - NotificationRequestDTO
 * @param {string} instituteCode - X-Institute-Code header
 */
export const sendDirectNotification = (dto, instituteCode) => {
  return axiosInstance.post("/notification/send", dto, {
    headers: getHeaders(instituteCode),
  });
};

/**
 * Sends SMS OTP code
 * @param {string} to - Recipient phone number
 * @param {string} message - OTP text message
 */
export const sendOtp = (to, message) => {
  return axiosInstance.post("/notification/send-otp", { to, message });
};

/**
 * Direct email test endpoint
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} body - Email body
 * @param {string} instituteCode - X-Institute-Code header
 */
export const sendDirectEmailTest = (to, subject, body, instituteCode) => {
  return axiosInstance.post("/notification/email/test", null, {
    params: { to, subject, body },
    headers: getHeaders(instituteCode),
  });
};

/**
 * Retrieves notifications for a specific user type (and optional userId)
 * @param {string} userId - Optional user identifier
 * @param {string} userType - ADMIN, STUDENT, STAFF, etc.
 * @param {string} [instituteCode] - Optional institute code
 */
export const getUserNotifications = (userId, userType, instituteCode) => {
  return axiosInstance.get("/notification/user", {
    params: { userId, userType },
    headers: getHeaders(instituteCode),
  });
};

/**
 * Retrieves pending notifications
 * @param {string} instituteCode - X-Institute-Code header
 */
export const getPendingNotifications = (instituteCode) => {
  return axiosInstance.get("/notification/pending", {
    headers: getHeaders(instituteCode),
  });
};

/**
 * Sends a notification in bulk to a list of emails
 * @param {Object} dto - BulkNotificationRequestDTO
 * @param {string} instituteCode - X-Institute-Code header
 */
export const sendBulkNotification = (dto, instituteCode) => {
  return axiosInstance.post("/notification/bulk", dto, {
    headers: getHeaders(instituteCode),
  });
};

/**
 * Simulates a Kafka event trigger for testing
 * @param {Object} event - NotificationEvent
 * @param {string} instituteCode - X-Institute-Code header
 */
export const testKafkaEvent = (event, instituteCode) => {
  return axiosInstance.post("/notification/test", event, {
    headers: getHeaders(instituteCode),
  });
};

/**
 * Retrieves list of failed notifications
 */
export const getFailedNotifications = () => {
  return axiosInstance.get("/notification/failed");
};

/**
 * Triggers a retry on all failed notifications
 */
export const retryAllFailed = () => {
  return axiosInstance.get("/notification/failed/retry-all");
};

/**
 * Marks all notifications as read for a specific user
 * @param {string} userId - Optional user identifier
 * @param {string} userType - User type
 * @param {string} instituteCode - X-Institute-Code header
 */
export const markAllRead = (userId, userType, instituteCode) => {
  return axiosInstance.post("/notification/mark-all-read", null, {
    params: { userId, userType },
    headers: getHeaders(instituteCode),
  });
};

/**
 * Diagnostic ping to check if notification service is up
 */
export const pingNotificationService = () => {
  return axiosInstance.get("/notification/ping");
};

// ==========================================
// 2. IN-APP STUDENT NOTIFICATION APIs
// Mapped to /notifications (plural base path via gateway)
// ==========================================

/**
 * Asynchronously triggers creation of in-app notifications
 * @param {Object} dto - InAppNotificationRequestDTO
 */
export const createInAppNotifications = (dto) => {
  return axiosInstance.post("/notifications", dto);
};

/**
 * Retrieves paged notifications for a student
 * @param {number|string} studentId - Student identifier
 * @param {Object} [queryParams] - Pagination and sorting options
 * @param {number} [queryParams.page=0] - Page index
 * @param {number} [queryParams.size=20] - Page size
 * @param {boolean} [queryParams.unreadOnly=false] - Filter unread only
 * @param {string} [queryParams.sortBy="createdAt"] - Sorting column
 * @param {string} [queryParams.direction="desc"] - Sorting direction ('asc' | 'desc')
 */
export const getStudentNotifications = (studentId, queryParams = {}) => {
  return axiosInstance.get(`/notifications/student/${studentId}`, {
    params: {
      page: queryParams.page ?? 0,
      size: queryParams.size ?? 20,
      unreadOnly: queryParams.unreadOnly ?? false,
      sortBy: queryParams.sortBy ?? "createdAt",
      direction: queryParams.direction ?? "desc",
    },
  });
};

/**
 * Retrieves the count of unread notifications for a student
 * @param {number|string} studentId - Student identifier
 */
export const getStudentUnreadCount = (studentId) => {
  return axiosInstance.get(`/notifications/student/${studentId}/unread-count`);
};

/**
 * Marks an individual in-app notification as read
 * @param {number|string} notificationId - Notification ID
 */
export const markNotificationAsRead = (notificationId) => {
  return axiosInstance.put(`/notifications/${notificationId}/read`);
};

/**
 * Marks all notifications as read for a student
 * @param {number|string} studentId - Student identifier
 */
export const markAllNotificationsAsRead = (studentId) => {
  return axiosInstance.put(`/notifications/student/${studentId}/read-all`);
};

/**
 * Deletes a single in-app notification
 * @param {number|string} notificationId - Notification ID
 */
export const deleteNotification = (notificationId) => {
  return axiosInstance.delete(`/notifications/${notificationId}`);
};

/**
 * Deletes all notifications for a student
 * @param {number|string} studentId - Student identifier
 */
export const deleteAllNotifications = (studentId) => {
  return axiosInstance.delete(`/notifications/student/${studentId}`);
};

/**
 * Helper to subscribe to real-time Server-Sent Events (SSE) for a student.
 * Returns a native browser EventSource instance.
 *
 * @param {number|string} studentId - Student identifier
 * @param {Object} [callbacks] - Event listener callbacks
 * @param {Function} [callbacks.onMessage] - Triggers on new general message events
 * @param {Function} [callbacks.onNotification] - Triggers on backend-specific "notification" event
 * @param {Function} [callbacks.onUnreadCount] - Triggers on backend-specific "unread-count" event
 * @param {Function} [callbacks.onError] - Triggers on connection error
 * @param {Function} [callbacks.onOpen] - Triggers when connection is established
 * @returns {EventSource}
 */
export const subscribeToRealTimeNotifications = (studentId, token, callbacks = {}) => {
  let actualToken = token;
  let actualCallbacks = callbacks;
  if (typeof token === "object" && token !== null) {
    actualCallbacks = token;
    actualToken = null;
  }

  const url = actualToken
    ? `${axiosInstance.defaults.baseURL}/notifications/student/${studentId}/sse?token=${actualToken}`
    : `${axiosInstance.defaults.baseURL}/notifications/student/${studentId}/sse`;

  const eventSource = new EventSource(url, { withCredentials: true });

  const activeCallbacks = actualCallbacks || {};

  if (activeCallbacks.onMessage) {
    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        activeCallbacks.onMessage(data, event);
      } catch (e) {
        activeCallbacks.onMessage(event.data, event);
      }
    };
  }

  if (activeCallbacks.onNotification) {
    eventSource.addEventListener("notification", (event) => {
      try {
        const data = JSON.parse(event.data);
        activeCallbacks.onNotification(data, event);
      } catch (e) {
        activeCallbacks.onNotification(event.data, event);
      }
    });
  }

  if (activeCallbacks.onUnreadCount) {
    eventSource.addEventListener("unread-count", (event) => {
      try {
        const data = JSON.parse(event.data);
        activeCallbacks.onUnreadCount(data, event);
      } catch (e) {
        activeCallbacks.onUnreadCount(event.data, event);
      }
    });
  }

  if (activeCallbacks.onError) {
    eventSource.onerror = (error) => {
      activeCallbacks.onError(error);
    };
  }

  if (activeCallbacks.onOpen) {
    eventSource.onopen = (event) => {
      activeCallbacks.onOpen(event);
    };
  }

  return eventSource;
};
