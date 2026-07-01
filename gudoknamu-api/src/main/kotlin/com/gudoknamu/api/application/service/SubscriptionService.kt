package com.gudoknamu.api.application.service

import com.gudoknamu.api.domain.entity.Subscription
import com.gudoknamu.api.domain.entity.User
import com.gudoknamu.api.domain.repository.SubscriptionRepository
import com.gudoknamu.api.interfaces.rest.dto.SubscriptionRequest
import com.gudoknamu.api.interfaces.rest.dto.SubscriptionResponse
import com.gudoknamu.api.interfaces.rest.dto.SubscriptionUpdateRequest
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
class SubscriptionService(
    private val subscriptionRepository: SubscriptionRepository
) {
    @Transactional(readOnly = true)
    fun getSubscriptions(user: User): List<SubscriptionResponse> {
        return subscriptionRepository.findAllByUser(user)
            .filter { it.status != com.gudoknamu.api.domain.entity.SubscriptionStatus.DELETED }
            .map { SubscriptionResponse.from(it) }
    }

    @Transactional
    fun createSubscription(user: User, request: SubscriptionRequest): SubscriptionResponse {
        val subscription = Subscription(
            user = user,
            serviceName = request.serviceName,
            category = request.category,
            amount = request.amount,
            currency = request.currency,
            billingCycle = request.billingCycle,
            startDate = request.startDate,
            nextBillingDate = calculateNextBillingDate(request.startDate, request.billingCycle)
        )
        return SubscriptionResponse.from(subscriptionRepository.save(subscription))
    }
    @Transactional
    fun createSubscriptions(user: User, requests: List<SubscriptionRequest>): List<SubscriptionResponse> {
        return requests.map { request ->
            val subscription = Subscription(
                user = user,
                serviceName = request.serviceName,
                category = request.category,
                amount = request.amount,
                currency = request.currency,
                billingCycle = request.billingCycle,
                startDate = request.startDate,
                nextBillingDate = calculateNextBillingDate(request.startDate, request.billingCycle)
            )
            SubscriptionResponse.from(subscriptionRepository.save(subscription))
        }
    }

    @Transactional
    fun updateStatus(id: Long, status: com.gudoknamu.api.domain.entity.SubscriptionStatus): SubscriptionResponse {
        val subscription = subscriptionRepository.findById(id).orElseThrow {
            throw NoSuchElementException("Subscription not found")
        }
        subscription.status = status
        subscription.updatedAt = java.time.LocalDateTime.now()
        return SubscriptionResponse.from(subscriptionRepository.save(subscription))
    }

    @Transactional
    fun updateSubscription(id: Long, request: SubscriptionUpdateRequest): SubscriptionResponse {
        val subscription = subscriptionRepository.findById(id).orElseThrow {
            throw NoSuchElementException("Subscription not found")
        }
        subscription.serviceName = request.serviceName
        subscription.category = request.category ?: subscription.category
        subscription.amount = request.amount
        subscription.billingCycle = request.billingCycle
        subscription.nextBillingDate = request.nextBillingDate
        subscription.updatedAt = java.time.LocalDateTime.now()
        
        return SubscriptionResponse.from(subscriptionRepository.save(subscription))
    }

    @Transactional
    fun deleteSubscription(id: Long) {
        val subscription = subscriptionRepository.findById(id).orElseThrow {
            throw NoSuchElementException("Subscription not found")
        }
        subscriptionRepository.delete(subscription)
    }


    private fun calculateNextBillingDate(startDate: java.time.LocalDate, cycle: com.gudoknamu.api.domain.entity.BillingCycle): java.time.LocalDate {
        return when (cycle) {
            com.gudoknamu.api.domain.entity.BillingCycle.MONTHLY -> startDate.plusMonths(1)
            com.gudoknamu.api.domain.entity.BillingCycle.YEARLY -> startDate.plusYears(1)
        }
    }
}
