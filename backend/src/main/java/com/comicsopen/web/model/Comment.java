
package com.comicsopen.web.model;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "comments")
public class Comment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    public Post post;
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    public Member author;
    @Column(nullable = false, length = 1000)
    public String content;
    @Column(nullable = false)
    public LocalDateTime createdAt;

    protected Comment() {}
    public Comment(Post post, Member author, String content) {
        this.post = post;
        this.author = author;
        this.content = content;
        this.createdAt = LocalDateTime.now();
    }
}
