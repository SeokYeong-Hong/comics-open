
package com.comicsopen.web.repository;

import com.comicsopen.web.model.Comment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {

    List<Comment> findByPost_IdOrderByCreatedAtAsc(Long postId);

    long deleteByPost_Id(Long postId);
}
