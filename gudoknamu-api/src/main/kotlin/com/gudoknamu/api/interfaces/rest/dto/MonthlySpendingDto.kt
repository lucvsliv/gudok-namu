package com.gudoknamu.api.interfaces.rest.dto

import java.math.BigDecimal
import java.time.LocalDateTime

data class MonthlySpendingDto(
    val year: Int,
    val month: Int,
    val totalAmount: BigDecimal,
    val calculatedAt: LocalDateTime,
    val subscriptionCount: Int = 0
)
