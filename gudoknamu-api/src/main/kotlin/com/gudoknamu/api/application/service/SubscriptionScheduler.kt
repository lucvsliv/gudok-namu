package com.gudoknamu.api.application.service

import com.gudoknamu.api.domain.entity.SubscriptionStatus
import com.gudoknamu.api.domain.repository.SubscriptionRepository
import org.slf4j.LoggerFactory
import org.springframework.scheduling.annotation.Scheduled
import org.springframework.stereotype.Component
import org.springframework.transaction.annotation.Transactional
import java.time.LocalDateTime

import java.time.LocalDate

@Component
class SubscriptionScheduler(
    private val subscriptionRepository: SubscriptionRepository,
    private val notificationService: NotificationService
) {
    private val logger = LoggerFactory.getLogger(SubscriptionScheduler::class.java)

    /**
     * Run daily at midnight to find DELETED subscriptions that have been
     * deleted for more than 1 month and permanently remove them from the database.
     */
    @Scheduled(cron = "0 0 0 * * *")
    @org.springframework.context.event.EventListener(org.springframework.boot.context.event.ApplicationReadyEvent::class)
    @Transactional
    fun deleteExpiredDeletedSubscriptions() {
        logger.info("Running job to permanently remove expired DELETED subscriptions...")
        
        // Find subscriptions deleted exactly 1 month ago or earlier
        val oneMonthAgo = LocalDateTime.now().minusMonths(1)
        val expiredSubscriptions = subscriptionRepository.findByStatusAndUpdatedAtBefore(
            SubscriptionStatus.DELETED,
            oneMonthAgo
        )

        if (expiredSubscriptions.isNotEmpty()) {
            subscriptionRepository.deleteAll(expiredSubscriptions)
            logger.info("Successfully permanently deleted ${expiredSubscriptions.size} subscriptions.")
        } else {
            logger.info("No expired DELETED subscriptions found.")
        }
    }

    /**
     * Run daily to check for ACTIVE subscriptions that are due in exactly 3 days.
     */
    @Scheduled(cron = "0 0 9 * * *")
    @Transactional
    fun checkUpcomingBillings() {
        logger.info("Checking for subscriptions billing in 3 days...")
        
        val targetDate = LocalDate.now().plusDays(3)
        val upcomingSubscriptions = subscriptionRepository.findByStatusAndNextBillingDate(
            SubscriptionStatus.ACTIVE,
            targetDate
        )

        if (upcomingSubscriptions.isNotEmpty()) {
            upcomingSubscriptions.forEach { sub ->
                val payload = mapOf(
                    "serviceName" to sub.serviceName,
                    "amount" to sub.amount,
                    "nextBillingDate" to sub.nextBillingDate
                )
                notificationService.sendNotification(sub.user.email, "upcoming_billing", payload)
            }
            logger.info("Sent upcoming billing notifications for ${upcomingSubscriptions.size} subscriptions.")
        } else {
            logger.info("No upcoming billings in 3 days found.")
        }
    }
}
