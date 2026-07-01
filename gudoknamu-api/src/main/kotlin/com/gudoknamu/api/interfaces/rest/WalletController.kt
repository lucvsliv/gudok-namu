package com.gudoknamu.api.interfaces.rest

import com.gudoknamu.api.application.service.WalletService
import com.gudoknamu.api.domain.repository.UserRepository
import com.gudoknamu.api.interfaces.rest.dto.ChargeRequest
import com.gudoknamu.api.interfaces.rest.dto.ConfirmPaymentRequest
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.oauth2.core.user.OAuth2User
import org.springframework.web.bind.annotation.*
import org.springframework.web.server.ResponseStatusException
import java.math.BigDecimal

@RestController
@RequestMapping("/api/wallet")
class WalletController(
    private val walletService: WalletService,
    private val userRepository: UserRepository
) {
    @GetMapping("/balance")
    fun getBalance(
        @AuthenticationPrincipal oAuth2User: OAuth2User?,
        @RequestHeader(value = "user-email", required = false) mockEmail: String?
    ): ResponseEntity<Map<String, BigDecimal>> {
        val email = oAuth2User?.attributes?.get("email") as String? ?: mockEmail
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "No user email provided")
        
        val user = userRepository.findByEmail(email).orElseThrow {
            ResponseStatusException(HttpStatus.NOT_FOUND, "User not found")
        }
        
        return ResponseEntity.ok(mapOf("balance" to user.balance))
    }

    @PostMapping("/charge/init")
    fun initCharge(
        @AuthenticationPrincipal oAuth2User: OAuth2User?,
        @RequestHeader(value = "user-email", required = false) mockEmail: String?,
        @RequestBody request: ChargeRequest
    ): ResponseEntity<Void> {
        val email = oAuth2User?.attributes?.get("email") as String? ?: mockEmail
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED)
        val user = userRepository.findByEmail(email).orElseThrow()
        
        walletService.createPaymentRecord(user.id!!, request.orderId, request.amount)
        return ResponseEntity.ok().build()
    }

    @PostMapping("/charge/confirm")
    fun confirmCharge(
        @AuthenticationPrincipal oAuth2User: OAuth2User?,
        @RequestHeader(value = "user-email", required = false) mockEmail: String?,
        @RequestBody request: ConfirmPaymentRequest
    ): ResponseEntity<Map<String, Any>> {
        val email = oAuth2User?.attributes?.get("email") as String? ?: mockEmail
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED)
        val user = userRepository.findByEmail(email).orElseThrow()
        
        return try {
            val success = walletService.confirmPayment(user.id!!, request)
            if (success) {
                ResponseEntity.ok(mapOf("success" to true))
            } else {
                ResponseEntity.badRequest().body(mapOf("success" to false, "error" to "Payment failed"))
            }
        } catch (e: Exception) {
            ResponseEntity.badRequest().body(mapOf("success" to false, "error" to e.message!!))
        }
    }
}
