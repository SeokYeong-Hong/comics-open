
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
@RequestMapping("/api/posts/{postId}/comments")
public class CommentController {
    private final CommentRepository comments;
    private final PostRepository posts;
    private final MemberRepository members;

    public CommentController(CommentRepository comments, PostRepository posts, MemberRepository members) {
        this.comments = comments;
        this.posts = posts;
        this.members = members;
    }
    public static class CommentView {
        public final Long id, authorId;
        public final String content, author;
        public final LocalDateTime createdAt;
        CommentView(Comment c) {
            id = c.id;
            authorId = c.author.id;
            author = c.author.nickname;
            content = c.content;
            createdAt = c.createdAt;
        }
    }
    private Long current(HttpSession session) {
        Object id = session.getAttribute("memberId");
        return id instanceof Long ? (Long) id : null;
    }

    @GetMapping
    public ResponseEntity<?> list(@PathVariable Long postId) {
        if (!posts.existsById(postId)) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(comments.findByPost_IdOrderByCreatedAtAsc(postId)
            .stream().map(CommentView::new).collect(Collectors.toList()));
    }

    @PostMapping
    public ResponseEntity<?> create(@PathVariable Long postId,
                                    @Valid @RequestBody Requests.CommentInput input, HttpSession session) {
        Long id = current(session);
        if (id == null) return ResponseEntity.status(401).body(Map.of("error", "로그인이 필요합니다."));
        Post post = posts.findById(postId).orElse(null);
        if (post == null) return ResponseEntity.notFound().build();
        Member member = members.findById(id).orElse(null);
        if (member == null) return ResponseEntity.status(401).body(Map.of("error", "계정을 찾을 수 없습니다."));
        if (input.content.trim().isEmpty())
            return ResponseEntity.badRequest().body(Map.of("error", "댓글 내용을 입력하세요."));
        Comment comment = comments.save(new Comment(post, member, input.content.trim()));
        return ResponseEntity.status(201).body(new CommentView(comment));
    }

    @DeleteMapping("/{commentId}")
    public ResponseEntity<?> delete(@PathVariable Long postId, @PathVariable Long commentId, HttpSession session) {
        Long id = current(session);
        if (id == null) return ResponseEntity.status(401).body(Map.of("error", "로그인이 필요합니다."));
        Comment comment = comments.findById(commentId).orElse(null);
        if (comment == null || !comment.post.id.equals(postId)) return ResponseEntity.notFound().build();
        if (!comment.author.id.equals(id))
            return ResponseEntity.status(403).body(Map.of("error", "작성자만 삭제할 수 있습니다."));
        comments.delete(comment);
        return ResponseEntity.noContent().build();
    }
}
