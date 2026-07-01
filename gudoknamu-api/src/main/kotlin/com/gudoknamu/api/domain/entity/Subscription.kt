package com.gudoknamu.api.domain.entity

import jakarta.persistence.*
import java.math.BigDecimal
import java.time.LocalDate
import java.time.LocalDateTime

@Entity
@Table(name = "subscriptions")
class Subscription(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long? = null,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    val user: User,

    @Column(nullable = false)
    var serviceName: String,

    @Column
    var category: String? = null,

    @Column(nullable = false)
    var amount: BigDecimal,

    @Column(nullable = false)
    val currency: String = "KRW",

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var billingCycle: BillingCycle,

    @Column(nullable = false)
    val startDate: LocalDate,

    @Column
    var nextBillingDate: LocalDate? = null,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var status: SubscriptionStatus = SubscriptionStatus.ACTIVE,

    @Column(nullable = false)
    val createdAt: LocalDateTime = LocalDateTime.now(),

    @Column(nullable = false)
    var updatedAt: LocalDateTime = LocalDateTime.now()
)

enum class BillingCycle {
    MONTHLY, YEARLY
}

enum class SubscriptionStatus {
    ACTIVE, CANCELLED, PAUSED, DELETED
}
