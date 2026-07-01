package com.gudoknamu.api.domain.repository

import com.gudoknamu.api.domain.entity.AuthProvider
import com.gudoknamu.api.domain.entity.User
import org.springframework.data.jpa.repository.JpaRepository
import java.util.*

interface UserRepository : JpaRepository<User, Long> {
    fun findByEmail(email: String): Optional<User>
    fun findByProviderAndProviderId(provider: AuthProvider, providerId: String): Optional<User>
}
