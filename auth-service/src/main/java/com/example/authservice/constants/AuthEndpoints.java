package com.example.authservice.constants;

public class AuthEndpoints {

    public static final String BASE_URL = "/auth";

    /** POST : Register a new user */
    public static final String SIGNUP = "/signup";

    /** POST : Login with email and password */
    public static final String LOGIN = "/login";

    /** GET : Get current user details from cookie */
    public static final String ME = "/me";

    /** POST : Clear the cookie */
    public static final String LOGOUT = "/logout";
}
