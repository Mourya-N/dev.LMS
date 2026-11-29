package com.lms.paymentservice.repository;

import com.lms.paymentservice.model.RazorpayConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RazorpayConfigRepository extends JpaRepository<RazorpayConfig, String> {
}
