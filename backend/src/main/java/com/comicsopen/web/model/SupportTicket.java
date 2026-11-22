
package com.comicsopen.web.model;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "support_tickets")
public class SupportTicket {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    public Member author;
    @Column(nullable = false, length = 10)
    public String type; // INQUIRY 또는 BUG
    @Column(nullable = false, length = 100)
    public String title;
    @Column(nullable = false, length = 2000)
    public String content;
    @Column(nullable = false, length = 20)
    public String status;
    @Column(nullable = false)
    public LocalDateTime createdAt;

    protected SupportTicket() {}
    public SupportTicket(Member author, String type, String title, String content) {
        this.author = author;
        this.type = type;
        this.title = title;
        this.content = content;
        this.status = "접수됨";
        this.createdAt = LocalDateTime.now();
    }
}
