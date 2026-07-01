package com.gudoknamu.api.interfaces.rest

import com.gudoknamu.api.application.service.StatsService
import com.gudoknamu.api.domain.repository.UserRepository
import com.gudoknamu.api.interfaces.rest.dto.MonthlySpendingDto
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.oauth2.core.user.OAuth2User
import org.springframework.web.bind.annotation.GetMapping
import org.springframework.web.bind.annotation.RequestHeader
import org.springframework.web.bind.annotation.RequestMapping
import org.springframework.web.bind.annotation.RestController
import org.springframework.web.server.ResponseStatusException

@RestController
@RequestMapping("/api/stats")
class StatsController(
    private val statsService: StatsService,
    private val userRepository: UserRepository
) {

    @GetMapping("/monthly")
    fun getMonthlySpendings(
        @AuthenticationPrincipal oAuth2User: OAuth2User?,
        @RequestHeader(value = "user-email", required = false) mockEmail: String?
    ): ResponseEntity<List<MonthlySpendingDto>> {
        val email = oAuth2User?.attributes?.get("email") as String? ?: mockEmail
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "No user email provided")

        val user = userRepository.findByEmail(email).orElseThrow {
            ResponseStatusException(HttpStatus.NOT_FOUND, "User not found")
        }
        
        val spendings = statsService.getMonthlySpendings(user.id!!)
        return ResponseEntity.ok(spendings)
    }

    @GetMapping("/compare")
    fun getCompareStats(
        @AuthenticationPrincipal oAuth2User: OAuth2User?,
        @RequestHeader(value = "user-email", required = false) mockEmail: String?
    ): ResponseEntity<com.gudoknamu.api.interfaces.rest.dto.CompareStatsResponse> {
        val email = oAuth2User?.attributes?.get("email") as String? ?: mockEmail
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "No user email provided")

        val user = userRepository.findByEmail(email).orElseThrow {
            ResponseStatusException(HttpStatus.NOT_FOUND, "User not found")
        }

        val compareStats = statsService.getCompareStats(user.id!!)
        return ResponseEntity.ok(compareStats)
    }
}
