
package com.comicsopen.web.model;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "posts")
public class Post {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @Column(nullable = false, length = 80)
    public String title;
    @Column(nullable = false, length = 2000)
    public String content;
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    public Member author;
    @Column(nullable = false)
    public LocalDateTime createdAt;
    // 기존 DB에 게시글이 있어도 마이그레이션이 되도록 nullable로 유지
    @Column(length = 10)
    public String category;

    protected Post() {}
    public Post(String title, String content, Member author, String category) {
        this.title = title;
        this.content = content;
        this.author = author;
        this.category = category;
        this.createdAt = LocalDateTime.now();
    }
}
