package com.gudoknamu.api.application.service

import com.gudoknamu.api.domain.entity.AuthProvider
import com.gudoknamu.api.domain.entity.User
import com.gudoknamu.api.domain.repository.UserRepository
import com.gudoknamu.api.interfaces.rest.dto.AuthResponse
import com.gudoknamu.api.interfaces.rest.dto.LoginRequest
import com.gudoknamu.api.interfaces.rest.dto.SignupRequest
import com.gudoknamu.api.interfaces.rest.dto.ChangePasswordRequest
import com.gudoknamu.api.interfaces.rest.dto.UpdateProfileRequest
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
class AuthService(
    private val userRepository: UserRepository
) {
    private val passwordEncoder = BCryptPasswordEncoder()

    @Transactional
    fun signup(request: SignupRequest): AuthResponse {
        if (userRepository.findByEmail(request.email).isPresent) {
            throw IllegalArgumentException("이미 존재하는 이메일입니다.")
        }

        val user = User(
            email = request.email,
            name = request.name,
            password = passwordEncoder.encode(request.password),
            provider = AuthProvider.LOCAL,
            birthYear = request.birthYear
        )

        val savedUser = userRepository.save(user)
        return AuthResponse(
            id = savedUser.id!!,
            email = savedUser.email,
            name = savedUser.name,
            birthYear = savedUser.birthYear
        )
    }

    @Transactional(readOnly = true)
    fun login(request: LoginRequest): AuthResponse {
        val user = userRepository.findByEmail(request.email)
            .orElseThrow { IllegalArgumentException("존재하지 않는 사용자입니다.") }

        if (user.password == null || !passwordEncoder.matches(request.password, user.password)) {
            throw IllegalArgumentException("비밀번호가 일치하지 않습니다.")
        }

        return AuthResponse(
            id = user.id!!,
            email = user.email,
            name = user.name,
            profileImage = user.profileImage,
            birthYear = user.birthYear
        )
    }

    @Transactional
    fun changePassword(email: String, request: ChangePasswordRequest) {
        val user = userRepository.findByEmail(email)
            .orElseThrow { IllegalArgumentException("존재하지 않는 사용자입니다.") }

        if (user.provider != AuthProvider.LOCAL) {
            throw IllegalArgumentException("소셜 로그인 사용자는 비밀번호를 변경할 수 없습니다.")
        }

        if (user.password == null || !passwordEncoder.matches(request.currentPassword, user.password)) {
            throw IllegalArgumentException("현재 비밀번호가 일치하지 않습니다.")
        }

        user.password = passwordEncoder.encode(request.newPassword)
        // userRepository.save(user) is not strictly needed because of @Transactional, but can be added if preferred.
    }

    @Transactional
    fun updateProfile(email: String, request: UpdateProfileRequest): AuthResponse {
        val user = userRepository.findByEmail(email)
            .orElseThrow { IllegalArgumentException("존재하지 않는 사용자입니다.") }

        user.name = request.name
        user.birthYear = request.birthYear

        return AuthResponse(
            id = user.id!!,
            email = user.email,
            name = user.name,
            profileImage = user.profileImage,
            birthYear = user.birthYear
        )
    }
}
