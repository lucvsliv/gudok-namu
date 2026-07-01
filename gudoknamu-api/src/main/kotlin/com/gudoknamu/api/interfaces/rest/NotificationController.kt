package com.gudoknamu.api.interfaces.rest

import com.gudoknamu.api.application.service.NotificationService
import com.gudoknamu.api.application.service.SubscriptionScheduler
import org.springframework.http.MediaType
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.PostMapping
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RequestParam
import org.springframework.web.bind.annotation.RequestHeader
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter

import com.gudoknamu.api.infrastructure.scheduler.MonthlySpendingScheduler

@RestController
@RequestMapping("/api")
class NotificationController(
    private val notificationService: NotificationService,
    private val subscriptionScheduler: SubscriptionScheduler,
    private val monthlySpendingScheduler: MonthlySpendingScheduler
) {
    @GetMapping("/notifications/subscribe", produces = [MediaType.TEXT_EVENT_STREAM_VALUE])
    fun subscribe(
        @RequestParam(required = false, defaultValue = "test@example.com") userEmail: String
    ): SseEmitter {
        return notificationService.subscribe(userEmail)
    }

    @PostMapping("/internal/test-scheduler")
    fun testScheduler(): ResponseEntity<Map<String, String>> {
        subscriptionScheduler.checkUpcomingBillings()
        return ResponseEntity.ok(mapOf("status" to "Scheduler triggered"))
    }

    @PostMapping("/internal/test-notification")
    fun testNotification(
        @RequestHeader(value = "user-email", required = false) mockEmail: String?
    ): ResponseEntity<Map<String, String>> {
        val email = mockEmail ?: "test@example.com"
        val payload = mapOf(
            "serviceName" to "넷플릭스 (테스트)",
            "amount" to 14900.0,
            "nextBillingDate" to java.time.LocalDate.now().plusDays(3).toString()
        )
        notificationService.sendNotification(email, "upcoming_billing", payload)
        return ResponseEntity.ok(mapOf("status" to "Notification sent to $email"))
    }

    @PostMapping("/internal/test-monthly-stats")
    fun testMonthlyStatsScheduler(): ResponseEntity<Map<String, String>> {
        monthlySpendingScheduler.calculateMonthlySpendings()
        return ResponseEntity.ok(mapOf("status" to "Monthly spending calculation triggered"))
    }
}
