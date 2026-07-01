package com.gudoknamu.api.interfaces.rest.dto

import com.gudoknamu.api.domain.entity.BillingCycle
import com.gudoknamu.api.domain.entity.Subscription
import com.gudoknamu.api.domain.entity.SubscriptionStatus
import java.math.BigDecimal
import java.time.LocalDate

data class SubscriptionRequest(
    val serviceName: String,
    val category: String? = null,
    val amount: BigDecimal,
    val currency: String = "KRW",
    val billingCycle: BillingCycle,
    val startDate: LocalDate
)

data class SubscriptionResponse(
    val id: Long,
    val serviceName: String,
    val category: String?,
    val amount: BigDecimal,
    val currency: String,
    val billingCycle: BillingCycle,
    val nextBillingDate: LocalDate?,
    val status: SubscriptionStatus,
    val updatedAt: String
) {
    companion object {
        fun from(entity: Subscription) = SubscriptionResponse(
            id = entity.id!!,
            serviceName = entity.serviceName,
            category = entity.category,
            amount = entity.amount,
            currency = entity.currency,
            billingCycle = entity.billingCycle,
            nextBillingDate = entity.nextBillingDate,
            status = entity.status,
            updatedAt = entity.updatedAt.toString()
        )
    }
}

data class SubscriptionUpdateRequest(
    val serviceName: String,
    val category: String? = null,
    val amount: BigDecimal,
    val billingCycle: BillingCycle,
    val nextBillingDate: LocalDate?
)
