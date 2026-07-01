package com.gudoknamu.api.infrastructure.config

import com.gudoknamu.api.domain.entity.*
import com.gudoknamu.api.domain.repository.*
import org.springframework.boot.context.event.ApplicationReadyEvent
import org.springframework.context.event.EventListener
import org.springframework.stereotype.Component
import java.math.BigDecimal
import java.time.LocalDate
import java.time.LocalDateTime

@Component
class DataSeedListener(
    private val userRepository: UserRepository,
    private val subscriptionRepository: SubscriptionRepository,
    private val paymentLogRepository: PaymentLogRepository,
    private val monthlySpendingRepository: MonthlySpendingRepository
) {
    @EventListener(ApplicationReadyEvent::class)
    fun seed() {
        val email = "test@example.com"
        val user = userRepository.findByEmail(email).orElseGet {
            userRepository.save(User(
                email = email,
                name = "Test User",
                provider = AuthProvider.GOOGLE,
                providerId = "test-google-id"
            ))
        }

        // 초기 데이터 생성을 중단하여 중복 항목을 제거합니다.
        // 사용자가 직접 추가한 데이터만 표시되도록 합니다.
        /*
        if (subscriptionRepository.findAllByUser(user).isEmpty()) {
            val netflix = subscriptionRepository.save(Subscription(
                user = user,
                serviceName = "Netflix",
                category = "Entertainment",
                amount = BigDecimal("17000"),
                currency = "KRW",
                billingCycle = BillingCycle.MONTHLY,
                startDate = LocalDate.now().minusMonths(3),
                nextBillingDate = LocalDate.now().plusDays(5)
            ))

            val youtube = subscriptionRepository.save(Subscription(
                user = user,
                serviceName = "YouTube Premium",
                category = "Entertainment",
                amount = BigDecimal("13.99"),
                currency = "USD",
                billingCycle = BillingCycle.MONTHLY,
                startDate = LocalDate.now().minusMonths(2),
                nextBillingDate = LocalDate.now().plusDays(15)
            ))

            // Add some payment logs
            paymentLogRepository.saveAll(listOf(
                PaymentLog(subscription = netflix, amount = BigDecimal("17.99"), paidAt = LocalDateTime.now().minusMonths(1)),
                PaymentLog(subscription = netflix, amount = BigDecimal("17.99"), paidAt = LocalDateTime.now().minusMonths(2)),
                PaymentLog(subscription = netflix, amount = BigDecimal("17.99"), paidAt = LocalDateTime.now().minusMonths(3)),
                PaymentLog(subscription = youtube, amount = BigDecimal("13.99"), paidAt = LocalDateTime.now().minusMonths(1)),
                PaymentLog(subscription = youtube, amount = BigDecimal("13.99"), paidAt = LocalDateTime.now().minusMonths(2))
            ))
        }
        */
        
        // Seed MonthlySpending for testing if empty
        if (monthlySpendingRepository.findAll().isEmpty()) {
            val now = LocalDate.now()
            val dummyAmounts = listOf(45000, 48000, 42000, 50000, 52000, 49000)
            
            val spendings = dummyAmounts.mapIndexed { index, amount ->
                val targetDate = now.minusMonths((index + 1).toLong())
                MonthlySpending(
                    user = user,
                    year = targetDate.year,
                    month = targetDate.monthValue,
                    totalAmount = BigDecimal(amount)
                )
            }
            monthlySpendingRepository.saveAll(spendings)
        }
    }
}
