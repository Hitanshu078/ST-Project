package com.SEHRA.notification.constants.apiEndPoints;

public class NotificationEndpoint {
    public static final String BASE_URL = "/api/notifications";

    public static final String CREATE_NOTIFICATION = "";
    public static final String GET_USER_NOTIFICATIONS = "/user/{userId}";
    public static final String MARK_AS_READ = "/{id}/read";
}
