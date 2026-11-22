
package com.comicsopen.web.controller;

import com.comicsopen.web.dto.Requests;
import com.comicsopen.web.model.*;
import com.comicsopen.web.repository.*;
import javax.servlet.http.HttpSession;
import javax.validation.Valid;
import org.springframework.http.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/posts")
public class PostController {
    private final PostRepository posts;
    private final MemberRepository members;
    private final CommentRepository comments;

    public PostController(PostRepository posts, MemberRepository members, CommentRepository comments) {
        this.posts = posts;
        this.members = members;
        this.comments = comments;
    }
    public static class PostView {
        public final Long id, authorId;
        public final String title, content, author, category;
        public final LocalDateTime createdAt;
        PostView(Post p) {
            id = p.id;
            title = p.title;
            content = p.content;
            author = p.author.nickname;
            authorId = p.author.id;
            category = "QNA".equals(p.category) ? "QNA" : "BOARD";
            createdAt = p.createdAt;
        }
    }
    private static Long current(HttpSession session) {
        Object id = session.getAttribute("memberId");
        return id instanceof Long ? (Long) id : null;
    }
    private static boolean validCategory(String category) {
        return "BOARD".equals(category) || "QNA".equals(category);
    }

    @GetMapping
    public List<PostView> all(@RequestParam(required = false) String category) {
        return posts.findAllByOrderByCreatedAtDesc().stream()
            .filter(p -> !validCategory(category) || ("QNA".equals(p.category) ? "QNA" : "BOARD").equals(category))
            .map(PostView::new).collect(Collectors.toList());
    }

    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody Requests.PostInput input, HttpSession session) {
        Long id = current(session);
        if (id == null) return ResponseEntity.status(401).body(Map.of("error", "로그인이 필요합니다."));
        Member member = members.findById(id).orElse(null);
        if (member == null) return ResponseEntity.status(401).body(Map.of("error", "계정을 찾을 수 없습니다."));
        String category = input.category == null ? "BOARD" : input.category;
        if (!validCategory(category)) return ResponseEntity.badRequest().body(Map.of("error", "게시판 유형을 확인하세요."));
        if (input.title.trim().isEmpty() || input.content.trim().isEmpty())
            return ResponseEntity.badRequest().body(Map.of("error", "제목과 내용을 입력하세요."));
        Post post = posts.save(new Post(input.title.trim(), input.content.trim(), member, category));
        return ResponseEntity.status(201).body(new PostView(post));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> edit(@PathVariable Long id, @Valid @RequestBody Requests.PostInput input,
                                   HttpSession session) {
        Post post = posts.findById(id).orElse(null);
        if (post == null) return ResponseEntity.notFound().build();
        Long memberId = current(session);
        if (memberId == null) return ResponseEntity.status(401).body(Map.of("error", "로그인이 필요합니다."));
        if (!post.author.id.equals(memberId))
            return ResponseEntity.status(403).body(Map.of("error", "작성자만 수정할 수 있습니다."));
        if (input.title.trim().isEmpty() || input.content.trim().isEmpty())
            return ResponseEntity.badRequest().body(Map.of("error", "제목과 내용을 입력하세요."));
        post.title = input.title.trim();
        post.content = input.content.trim();
        return ResponseEntity.ok(new PostView(posts.save(post)));
    }

    @Transactional
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id, HttpSession session) {
        Post post = posts.findById(id).orElse(null);
        if (post == null) return ResponseEntity.notFound().build();
        Long memberId = current(session);
        if (memberId == null) return ResponseEntity.status(401).body(Map.of("error", "로그인이 필요합니다."));
        if (!post.author.id.equals(memberId))
            return ResponseEntity.status(403).body(Map.of("error", "작성자만 삭제할 수 있습니다."));
        comments.deleteByPost_Id(id);
        posts.delete(post);
        return ResponseEntity.noContent().build();
    }
}
