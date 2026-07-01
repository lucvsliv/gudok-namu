package com.gudoknamu.api.interfaces.rest.dto

import com.gudoknamu.api.domain.entity.PaymentLog
import java.math.BigDecimal
import java.time.LocalDateTime

data class PaymentLogResponse(
    val id: Long,
    val amount: BigDecimal,
    val paidAt: LocalDateTime
) {
    companion object {
        fun from(entity: PaymentLog): PaymentLogResponse {
            return PaymentLogResponse(
                id = entity.id!!,
                amount = entity.amount,
                paidAt = entity.paidAt
            )
        }
    }
}
