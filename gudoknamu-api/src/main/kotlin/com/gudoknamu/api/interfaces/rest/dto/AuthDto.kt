package com.gudoknamu.api.interfaces.rest.dto

import jakarta.validation.constraints.Email
import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size

data class SignupRequest(
    @field:NotBlank
    @field:Email
    val email: String,

    @field:NotBlank
    @field:Size(min = 2, max = 20)
    val name: String,

    @field:NotBlank
    @field:Size(min = 6, max = 50)
    val password: String,

    val birthYear: Int? = null
)

data class LoginRequest(
    @field:NotBlank
    @field:Email
    val email: String,

    @field:NotBlank
    val password: String
)

data class AuthResponse(
    val id: Long,
    val email: String,
    val name: String,
    val profileImage: String? = null,
    val birthYear: Int? = null
)

data class ChangePasswordRequest(
    @field:NotBlank
    val currentPassword: String,

    @field:NotBlank
    @field:Size(min = 6, max = 50)
    val newPassword: String
)

data class UpdateProfileRequest(
    @field:NotBlank
    @field:Size(min = 2, max = 20)
    val name: String,

    val birthYear: Int? = null
)
