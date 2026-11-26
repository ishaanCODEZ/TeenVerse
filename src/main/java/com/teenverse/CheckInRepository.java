package com.teenverse;
import java.util.*; import org.springframework.data.jpa.repository.JpaRepository;
public interface CheckInRepository extends JpaRepository<CheckIn,Long>{ List<CheckIn> findTop10ByUserIdOrderByCreatedAtDesc(Long userId); }
