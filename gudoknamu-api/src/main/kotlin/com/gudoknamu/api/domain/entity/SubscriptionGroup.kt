package com.gudoknamu.api.domain.entity

import jakarta.persistence.*
import java.math.BigDecimal
import java.time.LocalDateTime

@Entity
@Table(name = "subscription_groups")
class SubscriptionGroup(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long? = null,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id", nullable = false)
    val owner: User,

    @Column(nullable = false)
    var serviceName: String,

    @Column(nullable = false)
    var totalPrice: BigDecimal,

    @Column(nullable = false)
    var maxMembers: Int,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var status: GroupStatus = GroupStatus.RECRUITING,

    @Column(nullable = false)
    val createdAt: LocalDateTime = LocalDateTime.now(),

    @Column(nullable = false)
    var updatedAt: LocalDateTime = LocalDateTime.now()
)

enum class GroupStatus {
    RECRUITING, FULL, COMPLETED
}
