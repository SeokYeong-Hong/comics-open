
package com.comicsopen.web.controller;

import com.comicsopen.web.dto.Requests;
import com.comicsopen.web.model.*;
import com.comicsopen.web.repository.*;
import javax.servlet.http.HttpSession;
import javax.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/tickets")
public class SupportTicketController {
    private final SupportTicketRepository tickets;
    private final MemberRepository members;

    public SupportTicketController(SupportTicketRepository tickets, MemberRepository members) {
        this.tickets = tickets;
        this.members = members;
    }
    public static class TicketView {
        public final Long id;
        public final String type, title, content, status;
        public final LocalDateTime createdAt;
        TicketView(SupportTicket ticket) {
            id = ticket.id;
            type = ticket.type;
            title = ticket.title;
            content = ticket.content;
            status = ticket.status;
            createdAt = ticket.createdAt;
        }
    }
    private Long current(HttpSession session) {
        Object id = session.getAttribute("memberId");
        return id instanceof Long ? (Long) id : null;
    }

    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody Requests.TicketInput input, HttpSession session) {
        Long id = current(session);
        if (id == null) return ResponseEntity.status(401).body(Map.of("error", "로그인이 필요합니다."));
        if (!"INQUIRY".equals(input.type) && !"BUG".equals(input.type))
            return ResponseEntity.badRequest().body(Map.of("error", "문의 유형을 확인하세요."));
        if (input.title.trim().isEmpty() || input.content.trim().isEmpty())
            return ResponseEntity.badRequest().body(Map.of("error", "제목과 내용을 입력하세요."));
        Member member = members.findById(id).orElse(null);
        if (member == null) return ResponseEntity.status(401).body(Map.of("error", "계정을 찾을 수 없습니다."));
        SupportTicket saved = tickets.save(new SupportTicket(member, input.type, input.title.trim(), input.content.trim()));
        return ResponseEntity.status(201).body(new TicketView(saved));
    }

    @GetMapping("/mine")
    public ResponseEntity<?> mine(HttpSession session) {
        Long id = current(session);
        if (id == null) return ResponseEntity.status(401).body(Map.of("error", "로그인이 필요합니다."));
        return ResponseEntity.ok(tickets.findByAuthor_IdOrderByCreatedAtDesc(id)
            .stream().map(TicketView::new).collect(Collectors.toList()));
    }
}
