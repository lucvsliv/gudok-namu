package com.gudoknamu.api.application.service

import com.gudoknamu.api.domain.repository.PaymentLogRepository
import com.gudoknamu.api.interfaces.rest.dto.PaymentLogResponse
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
class PaymentLogService(
    private val paymentLogRepository: PaymentLogRepository
) {
    @Transactional(readOnly = true)
    fun getPaymentLogs(subscriptionId: Long): List<PaymentLogResponse> {
        return paymentLogRepository.findBySubscriptionIdOrderByPaidAtDesc(subscriptionId)
            .map { PaymentLogResponse.from(it) }
    }
}
