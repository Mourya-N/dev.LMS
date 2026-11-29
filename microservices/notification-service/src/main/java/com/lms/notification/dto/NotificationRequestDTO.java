package com.lms.notification.dto;

import com.lms.notification.entity.enums.ChannelType;
import com.lms.notification.entity.enums.NotificationType;
import com.lms.notification.entity.enums.UserType;

public class NotificationRequestDTO {
    private String eventType;
    private String name;
    private Long userId;
    private UserType userType;
    private String email;
    private String phone;
    private NotificationType notificationType;
    private ChannelType channelType;
    private String title;
    private String message;
    private String instituteCode;
    private String login_url;
    private String orgName;
    private String password;
    private String courseName;
    private Double amount;
    private String paymentId;
    private String orderId;
    private String paymentMethod;
    private String paymentDate;


    public void getOrgName(String s) {
    }


    public void setSubject(String subject) {

    }
    // Manual no-args constructor
    public NotificationRequestDTO() {}

    // Manual constructor for safety
    public NotificationRequestDTO(String eventType, String name, Long userId, UserType userType, String email, String phone, NotificationType notificationType, ChannelType channelType, String title, String message, String instituteCode, String login_url, String orgName, String password) {
        this.eventType = eventType;
        this.name = name;
        this.userId = userId;
        this.userType = userType;
        this.email = email;
        this.phone = phone;
        this.notificationType = notificationType;
        this.channelType = channelType;
        this.title = title;
        this.message = message;
        this.instituteCode = instituteCode;
        this.login_url = login_url;
        this.orgName = orgName;
        this.password = password;
    }


    public String getEventType() { return eventType; }
    public void setEventType(String eventType) { this.eventType = eventType; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public UserType getUserType() { return userType; }
    public void setUserType(UserType userType) { this.userType = userType; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public NotificationType getNotificationType() { return notificationType; }
    public void setNotificationType(NotificationType notificationType) { this.notificationType = notificationType; }
    public ChannelType getChannelType() { return channelType; }
    public void setChannelType(ChannelType channelType) { this.channelType = channelType; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getInstituteCode() { return instituteCode; }
    public void setInstituteCode(String instituteCode) { this.instituteCode = instituteCode; }
    public String getLogin_url() { return login_url; }
    public void setLogin_url(String login_url) { this.login_url = login_url; }
    public String getOrgName() { return orgName; }
    public void setOrgName(String orgName) { this.orgName = orgName; }
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getCourseName() { return courseName; }
    public void setCourseName(String courseName) { this.courseName = courseName; }
    public Double getAmount() { return amount; }
    public void setAmount(Double amount) { this.amount = amount; }
    public String getPaymentId() { return paymentId; }
    public void setPaymentId(String paymentId) { this.paymentId = paymentId; }
    public String getOrderId() { return orderId; }
    public void setOrderId(String orderId) { this.orderId = orderId; }
    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
    private String certificateId;
    private String certificateUrl;

    public String getPaymentDate() { return paymentDate; }
    public void setPaymentDate(String paymentDate) { this.paymentDate = paymentDate; }
    public String getCertificateId() { return certificateId; }
    public void setCertificateId(String certificateId) { this.certificateId = certificateId; }
    public String getCertificateUrl() { return certificateUrl; }
    public void setCertificateUrl(String certificateUrl) { this.certificateUrl = certificateUrl; }

    // Job Notification fields
    private String companyName;
    private String role;
    private String skillsRequired;
    private String ctc;
    private String location;
    private String jobId;
    private java.util.List<String> jdPoints;

    public String getCompanyName() { return companyName; }
    public void setCompanyName(String companyName) { this.companyName = companyName; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getSkillsRequired() { return skillsRequired; }
    public void setSkillsRequired(String skillsRequired) { this.skillsRequired = skillsRequired; }
    public String getCtc() { return ctc; }
    public void setCtc(String ctc) { this.ctc = ctc; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getJobId() { return jobId; }
    public void setJobId(String jobId) { this.jobId = jobId; }
    public java.util.List<String> getJdPoints() { return jdPoints; }
    public void setJdPoints(java.util.List<String> jdPoints) { this.jdPoints = jdPoints; }
}
