package com.gudoknamu.api.domain.entity

import jakarta.persistence.*
import java.math.BigDecimal
import java.time.LocalDateTime

@Entity
@Table(name = "monthly_spendings")
class MonthlySpending(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long? = null,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    val user: User,

    @Column(nullable = false)
    val year: Int,

    @Column(nullable = false)
    val month: Int,

    @Column(nullable = false)
    var totalAmount: BigDecimal,

    @Column(nullable = false)
    var calculatedAt: LocalDateTime = LocalDateTime.now(),

    @Column(name = "subscription_count", nullable = false, columnDefinition = "int default 0")
    var subscriptionCount: Int = 0
)
