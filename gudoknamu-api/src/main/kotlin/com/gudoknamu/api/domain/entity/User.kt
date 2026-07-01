package com.gudoknamu.api.domain.entity

import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "users")
class User(
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    val id: Long? = null,

    @Column(unique = true, nullable = false)
    val email: String,

    @Column(nullable = false)
    var name: String,

    @Column
    var password: String? = null,

    @Column
    var profileImage: String? = null,

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    var provider: AuthProvider,

    @Column(nullable = true)
    var providerId: String? = null,

    @Column(nullable = true)
    var birthYear: Int? = null,

    @Column(nullable = false)
    var balance: java.math.BigDecimal = java.math.BigDecimal.ZERO,

    @Column(nullable = false)
    val createdAt: LocalDateTime = LocalDateTime.now(),

    @Column(nullable = false)
    var updatedAt: LocalDateTime = LocalDateTime.now()
)

enum class AuthProvider {
    LOCAL, GOOGLE, GITHUB, KAKAO
}
