package com.gudoknamu.api.domain.entity

import jakarta.persistence.*
import java.math.BigDecimal
import java.time.LocalDateTime

@Entity
@Table(name = "payment_logs")
class PaymentLog(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long? = null,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "subscription_id", nullable = false)
    val subscription: Subscription,

    @Column(nullable = false)
    val amount: BigDecimal,

    @Column(nullable = false)
    val paidAt: LocalDateTime = LocalDateTime.now()
)
