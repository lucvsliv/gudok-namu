package com.gudoknamu.api.interfaces.rest.dto

import java.math.BigDecimal

data class ChargeRequest(
    val amount: BigDecimal,
    val orderId: String
)

data class ConfirmPaymentRequest(
    val paymentKey: String,
    val orderId: String,
    val amount: BigDecimal
)
