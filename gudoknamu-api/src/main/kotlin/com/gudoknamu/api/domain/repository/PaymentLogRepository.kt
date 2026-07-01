package com.gudoknamu.api.domain.repository

import com.gudoknamu.api.domain.entity.PaymentLog
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface PaymentLogRepository : JpaRepository<PaymentLog, Long> {
    fun findBySubscriptionIdOrderByPaidAtDesc(subscriptionId: Long): List<PaymentLog>
}
