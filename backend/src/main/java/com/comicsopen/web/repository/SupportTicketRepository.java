
package com.comicsopen.web.repository;

import com.comicsopen.web.model.SupportTicket;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface SupportTicketRepository extends JpaRepository<SupportTicket, Long> {
    List<SupportTicket> findByAuthor_IdOrderByCreatedAtDesc(Long authorId);
}
