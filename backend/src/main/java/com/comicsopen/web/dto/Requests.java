
package com.comicsopen.web.dto;

import javax.validation.constraints.*;

public class Requests {
    public static class Signup {
        @NotBlank @Email public String email;
        @NotBlank @Size(min = 2, max = 30) public String nickname;
        @NotBlank @Size(min = 8, max = 72) public String password;
        public String email() { return email; }
        public String nickname() { return nickname; }
        public String password() { return password; }
    }

    public static class Login {
        @NotBlank public String email;
        @NotBlank public String password;
        public String email() { return email; }
        public String password() { return password; }
    }

    public static class PostInput {
        @NotBlank @Size(max = 80) public String title;
        @NotBlank @Size(max = 2000) public String content;
        public String category; // BOARD 또는 QNA; 기존 클라이언트는 생략 가능
        public String title() { return title; }
        public String content() { return content; }
    }

    public static class CommentInput {
        @NotBlank @Size(max = 1000) public String content;
    }

    public static class TicketInput {
        @NotBlank public String type;
        @NotBlank @Size(max = 100) public String title;
        @NotBlank @Size(max = 2000) public String content;
    }
}
