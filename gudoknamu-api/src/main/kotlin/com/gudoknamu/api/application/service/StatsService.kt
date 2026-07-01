package com.gudoknamu.api.application.service

import com.gudoknamu.api.domain.entity.MonthlySpending
import com.gudoknamu.api.domain.repository.MonthlySpendingRepository
import com.gudoknamu.api.domain.repository.SubscriptionRepository
import com.gudoknamu.api.domain.repository.UserRepository
import com.gudoknamu.api.interfaces.rest.dto.MonthlySpendingDto
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.math.BigDecimal
import java.time.LocalDate

@Service
class StatsService(
    private val monthlySpendingRepository: MonthlySpendingRepository,
    private val subscriptionRepository: SubscriptionRepository,
    private val userRepository: UserRepository
) {

    @Transactional(readOnly = true)
    fun getMonthlySpendings(userId: Long): List<MonthlySpendingDto> {
        val spendings = monthlySpendingRepository.findByUserIdOrderByYearDescMonthDesc(userId)
        return spendings.map {
            MonthlySpendingDto(
                year = it.year,
                month = it.month,
                totalAmount = it.totalAmount,
                calculatedAt = it.calculatedAt,
                subscriptionCount = it.subscriptionCount
            )
        }
    }

    @Transactional
    fun calculateAndSaveMonthlySpendings(year: Int, month: Int) {
        val users = userRepository.findAll()
        
        for (user in users) {
            val subscriptions = subscriptionRepository.findAllByUser(user)
            
            // Calculate total.
            var totalAmount = BigDecimal.ZERO
            var activeCount = 0
            for (sub in subscriptions) {
                if (sub.status == com.gudoknamu.api.domain.entity.SubscriptionStatus.ACTIVE) {
                    val amount = sub.amount
                    totalAmount = totalAmount.add(amount)
                    activeCount++
                }
            }
            
            val userId = user.id ?: continue
            val existing = monthlySpendingRepository.findByUserIdAndYearAndMonth(userId, year, month)
            if (existing != null) {
                // Update existing record
                existing.totalAmount = totalAmount
                existing.subscriptionCount = activeCount
                existing.calculatedAt = java.time.LocalDateTime.now()
                monthlySpendingRepository.save(existing)
            } else {
                // Save new record
                val spending = MonthlySpending(
                    user = user,
                    year = year,
                    month = month,
                    totalAmount = totalAmount,
                    subscriptionCount = activeCount
                )
                monthlySpendingRepository.save(spending)
            }
        }
    }

    @Transactional(readOnly = true)
    fun getCompareStats(userId: Long): com.gudoknamu.api.interfaces.rest.dto.CompareStatsResponse {
        val user = userRepository.findById(userId).orElseThrow {
            IllegalArgumentException("User not found")
        }

        val allSubscriptions = subscriptionRepository.findAll()
            .filter { it.status == com.gudoknamu.api.domain.entity.SubscriptionStatus.ACTIVE }

        // Group by User
        val userTotals = allSubscriptions.groupBy { it.user.id!! }.mapValues { (_, subs) ->
            subs.sumOf { sub ->
                var cost = if (sub.currency == "USD") {
                    sub.amount.toDouble() * 1500.0
                } else {
                    sub.amount.toDouble()
                }

                if (sub.billingCycle == com.gudoknamu.api.domain.entity.BillingCycle.YEARLY) {
                    cost /= 12.0
                }
                cost
            }
        }

        val nationalAverage = if (userTotals.isNotEmpty()) {
            userTotals.values.average()
        } else {
            0.0
        }

        var peerAverage = 0.0
        if (user.birthYear != null) {
            val currentYear = 2026
            val age = currentYear - user.birthYear!!
            val decade = (age / 10) * 10
            val unit = age % 10

            val (startAge, endAge) = when (unit) {
                in 0..2 -> Pair(decade, decade + 2)
                in 3..6 -> Pair(decade + 3, decade + 6)
                else -> Pair(decade + 7, decade + 9)
            }

            val peerUsers = userRepository.findAll().filter { u ->
                u.birthYear != null && (currentYear - u.birthYear!!) in startAge..endAge
            }

            val peerUserIds = peerUsers.mapNotNull { it.id }.toSet()
            val peerTotals = userTotals.filterKeys { it in peerUserIds }.values

            if (peerTotals.isNotEmpty()) {
                peerAverage = peerTotals.average()
            }
        }

        return com.gudoknamu.api.interfaces.rest.dto.CompareStatsResponse(
            nationalAverage = nationalAverage,
            peerAverage = peerAverage
        )
    }
}
