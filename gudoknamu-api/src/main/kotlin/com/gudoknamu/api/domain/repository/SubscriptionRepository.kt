package com.gudoknamu.api.domain.repository

import com.gudoknamu.api.domain.entity.Subscription
import com.gudoknamu.api.domain.entity.User
import org.springframework.data.jpa.repository.JpaRepository

interface SubscriptionRepository : JpaRepository<Subscription, Long> {
    fun findAllByUser(user: User): List<Subscription>
    fun findByStatusAndUpdatedAtBefore(status: com.gudoknamu.api.domain.entity.SubscriptionStatus, dateTime: java.time.LocalDateTime): List<Subscription>
    fun findByStatusAndNextBillingDate(status: com.gudoknamu.api.domain.entity.SubscriptionStatus, nextBillingDate: java.time.LocalDate): List<Subscription>
}
