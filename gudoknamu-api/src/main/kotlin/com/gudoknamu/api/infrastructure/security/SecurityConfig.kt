package com.gudoknamu.api.infrastructure.security

import com.gudoknamu.api.domain.entity.AuthProvider
import com.gudoknamu.api.domain.entity.User
import com.gudoknamu.api.domain.repository.UserRepository
import jakarta.servlet.http.HttpServletRequest
import jakarta.servlet.http.HttpServletResponse
import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.config.annotation.web.builders.HttpSecurity
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity
import org.springframework.security.core.Authentication
import org.springframework.security.oauth2.core.user.OAuth2User
import org.springframework.security.web.SecurityFilterChain
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler
import org.springframework.stereotype.Component
import java.time.LocalDateTime

@Configuration
@EnableWebSecurity
class SecurityConfig(
    private val oauth2SuccessHandler: OAuth2SuccessHandler
) {
    @Bean
    fun securityFilterChain(http: HttpSecurity): SecurityFilterChain {
        http
            .cors { }
            .csrf { it.disable() }
            .authorizeHttpRequests { auth ->
                auth.requestMatchers("/", "/error", "/login/**", "/oauth2/**", "/api/auth/**", "/api/internal/**", "/api/subscriptions/**", "/api/stats/**", "/api/groups/**", "/api/wallet/**", "/api/notifications/**").permitAll()
                    .anyRequest().authenticated()
            }
            .oauth2Login { oauth2 ->
                oauth2.successHandler(oauth2SuccessHandler)
            }
        
        return http.build()
    }

    @Bean
    fun corsConfigurationSource(): org.springframework.web.cors.CorsConfigurationSource {
        val configuration = org.springframework.web.cors.CorsConfiguration()
        configuration.allowedOrigins = listOf("*") // 개발 환경이므로 모두 허용
        configuration.allowedMethods = listOf("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
        configuration.allowedHeaders = listOf("*")
        configuration.allowCredentials = false
        val source = org.springframework.web.cors.UrlBasedCorsConfigurationSource()
        source.registerCorsConfiguration("/**", configuration)
        return source
    }
}

@Component
class OAuth2SuccessHandler(
    private val userRepository: UserRepository
) : SimpleUrlAuthenticationSuccessHandler() {

    override fun onAuthenticationSuccess(
        request: HttpServletRequest,
        response: HttpServletResponse,
        authentication: Authentication
    ) {
        val oAuth2User = authentication.principal as OAuth2User
        val attributes = oAuth2User.attributes

        val (email, name, profileImage, provider, providerId) = when {
            attributes.containsKey("sub") -> { // Google
                listOf(
                    attributes["email"] as String,
                    attributes["name"] as String,
                    attributes["picture"] as String?,
                    AuthProvider.GOOGLE,
                    attributes["sub"] as String
                )
            }
            attributes.containsKey("id") -> { // GitHub
                listOf(
                    attributes["email"] as String? ?: attributes["login"] as String,
                    attributes["name"] as String? ?: attributes["login"] as String,
                    attributes["avatar_url"] as String?,
                    AuthProvider.GITHUB,
                    attributes["id"].toString()
                )
            }
            else -> throw IllegalArgumentException("Unknown OAuth2 provider")
        }

        val user = userRepository.findByProviderAndProviderId(provider as AuthProvider, providerId as String)
            .map { existingUser ->
                existingUser.apply {
                    this.name = name as String
                    this.profileImage = profileImage as String?
                    this.updatedAt = LocalDateTime.now()
                }
            }
            .orElseGet {
                User(
                    email = email as String,
                    name = name as String,
                    profileImage = profileImage as String?,
                    provider = provider,
                    providerId = providerId
                )
            }

        userRepository.save(user)
        
        // Redirect to frontend dashboard (placeholder URL)
        val targetUrl = "http://localhost:3000/dashboard"
        clearAuthenticationAttributes(request)
        redirectStrategy.sendRedirect(request, response, targetUrl)
    }
}
