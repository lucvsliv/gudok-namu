package com.gudoknamu.api.interfaces.rest

import com.gudoknamu.api.application.service.SubscriptionService
import com.gudoknamu.api.domain.entity.User
import com.gudoknamu.api.domain.repository.UserRepository
import com.gudoknamu.api.interfaces.rest.dto.SubscriptionRequest
import com.gudoknamu.api.interfaces.rest.dto.SubscriptionResponse
import com.gudoknamu.api.interfaces.rest.dto.SubscriptionUpdateRequest
import org.springframework.http.HttpStatus
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.oauth2.core.user.OAuth2User
import org.springframework.web.bind.annotation.*
import org.springframework.web.server.ResponseStatusException

import com.gudoknamu.api.application.service.PaymentLogService
import com.gudoknamu.api.interfaces.rest.dto.PaymentLogResponse

@RestController
@RequestMapping("/api/subscriptions")
class SubscriptionController(
    private val subscriptionService: SubscriptionService,
    private val paymentLogService: PaymentLogService,
    private val userRepository: UserRepository
) {
    @GetMapping
    fun getSubscriptions(
        @AuthenticationPrincipal oAuth2User: OAuth2User?,
        @RequestHeader(value = "user-email", required = false) mockEmail: String?
    ): List<SubscriptionResponse> {
        val email = oAuth2User?.attributes?.get("email") as String? ?: mockEmail
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "No user email provided")
        
        val user = userRepository.findByEmail(email).orElseThrow {
            ResponseStatusException(HttpStatus.NOT_FOUND, "User not found")
        }
        return subscriptionService.getSubscriptions(user)
    }

    @PostMapping
    fun createSubscription(
        @AuthenticationPrincipal oAuth2User: OAuth2User?,
        @RequestHeader(value = "user-email", required = false) mockEmail: String?,
        @RequestBody request: SubscriptionRequest
    ): SubscriptionResponse {
        val user = getUser(oAuth2User, mockEmail)
        return subscriptionService.createSubscription(user, request)
    }
    @PostMapping("/bulk")
    fun createSubscriptions(
        @AuthenticationPrincipal oAuth2User: OAuth2User?,
        @RequestHeader(value = "user-email", required = false) mockEmail: String?,
        @RequestBody requests: List<SubscriptionRequest>
    ): List<SubscriptionResponse> {
        val user = getUser(oAuth2User, mockEmail)
        return subscriptionService.createSubscriptions(user, requests)
    }

    @PatchMapping("/{id}/status")
    fun updateStatus(
        @AuthenticationPrincipal oAuth2User: OAuth2User?,
        @RequestHeader(value = "user-email", required = false) mockEmail: String?,
        @PathVariable id: Long,
        @RequestParam status: com.gudoknamu.api.domain.entity.SubscriptionStatus
    ): SubscriptionResponse {
        val user = getUser(oAuth2User, mockEmail)
        // Check ownership
        val subscription = subscriptionService.getSubscriptions(user).find { it.id == id }
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Subscription not found for user")
        
        return subscriptionService.updateStatus(id, status)
    }

    @PutMapping("/{id}")
    fun updateSubscription(
        @AuthenticationPrincipal oAuth2User: OAuth2User?,
        @RequestHeader(value = "user-email", required = false) mockEmail: String?,
        @PathVariable id: Long,
        @RequestBody request: SubscriptionUpdateRequest
    ): SubscriptionResponse {
        val user = getUser(oAuth2User, mockEmail)
        // Check ownership
        subscriptionService.getSubscriptions(user).find { it.id == id }
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Subscription not found for user")
        
        return subscriptionService.updateSubscription(id, request)
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    fun deleteSubscription(
        @AuthenticationPrincipal oAuth2User: OAuth2User?,
        @RequestHeader(value = "user-email", required = false) mockEmail: String?,
        @PathVariable id: Long
    ) {
        val user = getUser(oAuth2User, mockEmail)
        // Check ownership
        subscriptionService.getSubscriptions(user).find { it.id == id }
            ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Subscription not found for user")
        
        subscriptionService.deleteSubscription(id)
    }

    @GetMapping("/{id}/payments")
    fun getPaymentLogs(
        @AuthenticationPrincipal oAuth2User: OAuth2User?,
        @RequestHeader(value = "user-email", required = false) mockEmail: String?,
        @PathVariable id: Long
    ): List<PaymentLogResponse> {
        // Simple security check: ensure user owns the subscription could be added here
        // For now, let's just return the logs
        return paymentLogService.getPaymentLogs(id)
    }

    private fun getUser(oAuth2User: OAuth2User?, mockEmail: String?): User {
        val email = oAuth2User?.attributes?.get("email") as String? ?: mockEmail
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "No user email provided")

        return userRepository.findByEmail(email).orElseThrow {
            ResponseStatusException(HttpStatus.NOT_FOUND, "User not found")
        }
    }

    private fun findUser(oAuth2User: OAuth2User): User {
        val email = oAuth2User.attributes["email"] as String
        return userRepository.findByEmail(email).orElseThrow {
            ResponseStatusException(HttpStatus.NOT_FOUND, "User not found")
        }
    }
}

@RestController
@RequestMapping("/api/internal")
class InternalSubscriptionController(
    private val subscriptionService: SubscriptionService,
    private val userRepository: UserRepository,
    @org.springframework.beans.factory.annotation.Value("\${internal.api-key}") private val apiKey: String
) {
    @GetMapping("/subscriptions/{email}")
    fun getSubscriptionsByEmail(
        @PathVariable email: String,
        @RequestHeader("X-Internal-API-Key") requestApiKey: String
    ): List<SubscriptionResponse> {
        if (apiKey != requestApiKey) {
            throw ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid API Key")
        }
        val user = userRepository.findByEmail(email).orElseThrow {
            ResponseStatusException(HttpStatus.NOT_FOUND, "User not found")
        }
        return subscriptionService.getSubscriptions(user)
    }

    @PostMapping("/subscriptions/{email}")
    fun createSubscription(
        @PathVariable email: String,
        @RequestBody request: SubscriptionRequest,
        @RequestHeader("X-Internal-API-Key") requestApiKey: String
    ): SubscriptionResponse {
        if (apiKey != requestApiKey) {
            throw ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid API Key")
        }
        val user = userRepository.findByEmail(email).orElseThrow {
            ResponseStatusException(HttpStatus.NOT_FOUND, "User not found")
        }
        return subscriptionService.createSubscription(user, request)
    }

    @PatchMapping("/subscriptions/{id}/status")
    fun updateSubscriptionStatus(
        @PathVariable id: Long,
        @RequestParam status: com.gudoknamu.api.domain.entity.SubscriptionStatus,
        @RequestHeader("X-Internal-API-Key") requestApiKey: String
    ): SubscriptionResponse {
        if (apiKey != requestApiKey) {
            throw ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid API Key")
        }
        return subscriptionService.updateStatus(id, status)
    }

    @PutMapping("/subscriptions/{id}")
    fun updateSubscription(
        @PathVariable id: Long,
        @RequestBody request: SubscriptionUpdateRequest,
        @RequestHeader("X-Internal-API-Key") requestApiKey: String
    ): SubscriptionResponse {
        if (apiKey != requestApiKey) {
            throw ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid API Key")
        }
        subscriptionService.updateSubscription(id, request)
        return subscriptionService.updateStatus(id, com.gudoknamu.api.domain.entity.SubscriptionStatus.ACTIVE)
    }

    @DeleteMapping("/subscriptions/{id}")
    fun deleteSubscription(
        @PathVariable id: Long,
        @RequestHeader("X-Internal-API-Key") requestApiKey: String
    ): SubscriptionResponse {
        if (apiKey != requestApiKey) {
            throw ResponseStatusException(HttpStatus.FORBIDDEN, "Invalid API Key")
        }
        return subscriptionService.updateStatus(id, com.gudoknamu.api.domain.entity.SubscriptionStatus.DELETED)
    }
}
