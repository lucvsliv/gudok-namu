package com.gudoknamu.api.interfaces.rest

import com.gudoknamu.api.application.service.AuthService
import com.gudoknamu.api.interfaces.rest.dto.AuthResponse
import com.gudoknamu.api.interfaces.rest.dto.LoginRequest
import com.gudoknamu.api.interfaces.rest.dto.SignupRequest
import com.gudoknamu.api.interfaces.rest.dto.ChangePasswordRequest
import com.gudoknamu.api.interfaces.rest.dto.UpdateProfileRequest
import jakarta.validation.Valid
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = ["http://localhost:3000"])
class AuthController(
    private val authService: AuthService
) {

    @PostMapping("/signup")
    fun signup(@Valid @RequestBody request: SignupRequest): ResponseEntity<AuthResponse> {
        return try {
            ResponseEntity.ok(authService.signup(request))
        } catch (e: IllegalArgumentException) {
            ResponseEntity.badRequest().build()
        }
    }

    @PostMapping("/login")
    fun login(@Valid @RequestBody request: LoginRequest): ResponseEntity<AuthResponse> {
        return try {
            ResponseEntity.ok(authService.login(request))
        } catch (e: IllegalArgumentException) {
            ResponseEntity.badRequest().build()
        }
    }

    @PutMapping("/password")
    fun changePassword(
        @RequestHeader("user-email", required = false) email: String?,
        @Valid @RequestBody request: ChangePasswordRequest
    ): ResponseEntity<Map<String, String>> {
        if (email == null) {
            return ResponseEntity.status(401).body(mapOf("error" to "Unauthorized: Missing user-email header"))
        }
        return try {
            authService.changePassword(email, request)
            ResponseEntity.ok(mapOf("message" to "비밀번호가 성공적으로 변경되었습니다."))
        } catch (e: IllegalArgumentException) {
            ResponseEntity.badRequest().body(mapOf("error" to (e.message ?: "Invalid request")))
        }
    }

    @PutMapping("/profile")
    fun updateProfile(
        @RequestHeader("user-email", required = false) email: String?,
        @Valid @RequestBody request: UpdateProfileRequest
    ): ResponseEntity<Any> {
        if (email == null) {
            return ResponseEntity.status(401).body(mapOf("error" to "Unauthorized: Missing user-email header"))
        }
        return try {
            ResponseEntity.ok(authService.updateProfile(email, request))
        } catch (e: IllegalArgumentException) {
            ResponseEntity.badRequest().body(mapOf("error" to (e.message ?: "Invalid request")))
        }
    }
}
