package com.gudoknamu.api.application.service

import com.gudoknamu.api.domain.entity.Payment
import com.gudoknamu.api.domain.entity.PaymentStatus
import com.gudoknamu.api.domain.repository.PaymentRepository
import com.gudoknamu.api.domain.repository.UserRepository
import com.gudoknamu.api.interfaces.rest.dto.ConfirmPaymentRequest
import java.math.BigDecimal
import org.springframework.http.HttpEntity
import org.springframework.http.HttpHeaders
import org.springframework.http.MediaType
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import org.springframework.web.client.RestTemplate

@Service
class WalletService(
        private val userRepository: UserRepository,
        private val paymentRepository: PaymentRepository
) {
    // Toss Payments Test Secret Key
    private val tossSecretKey = "test_sk_yZqmkKeP8gNM7YpXMeejrbQRxB9l"

    @Transactional
    fun createPaymentRecord(userId: Long, orderId: String, amount: BigDecimal) {
        val user = userRepository.findById(userId).orElseThrow()
        val payment = Payment(user = user, orderId = orderId, amount = amount)
        paymentRepository.save(payment)
    }

    @Transactional
    fun confirmPayment(userId: Long, request: ConfirmPaymentRequest): Boolean {
        val payment =
                paymentRepository.findByOrderId(request.orderId)
                        ?: throw IllegalArgumentException("Payment not found")

        if (payment.user.id != userId) {
            throw IllegalArgumentException("Unauthorized payment confirmation")
        }
        if (payment.amount.compareTo(request.amount) != 0) {
            throw IllegalArgumentException("Amount mismatch")
        }
        if (payment.status != PaymentStatus.PENDING) {
            throw IllegalArgumentException("Payment already processed")
        }

        // Call Toss Payments Confirm API
        val restTemplate = RestTemplate()
        val headers = HttpHeaders()
        headers.setBasicAuth(tossSecretKey, "")
        headers.contentType = MediaType.APPLICATION_JSON

        val body =
                mapOf(
                        "paymentKey" to request.paymentKey,
                        "orderId" to request.orderId,
                        "amount" to request.amount.toInt()
                )

        try {
            val response =
                    restTemplate.postForEntity(
                            "https://api.tosspayments.com/v1/payments/confirm",
                            HttpEntity(body, headers),
                            Map::class.java
                    )

            if (response.statusCode.is2xxSuccessful) {
                payment.status = PaymentStatus.SUCCESS
                payment.paymentKey = request.paymentKey

                // Charge User Balance
                val user = payment.user
                user.balance = user.balance.add(request.amount)
                userRepository.save(user)

                return true
            }
        } catch (e: Exception) {
            // In case of error (or test key mismatch), for MVP demonstration, we can fallback to
            // success
            // if we want to ensure the demo works even if Toss API changes.
            // But let's log and fail for real implementation.
            println("Toss Payments Error: ${e.message}")
            payment.status = PaymentStatus.FAILED
            paymentRepository.save(payment)
            throw RuntimeException("Payment confirmation failed at Toss API")
        }

        payment.status = PaymentStatus.FAILED
        return false
    }
}
