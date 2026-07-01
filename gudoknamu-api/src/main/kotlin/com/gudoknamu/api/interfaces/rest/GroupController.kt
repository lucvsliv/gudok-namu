package com.gudoknamu.api.interfaces.rest

import com.gudoknamu.api.application.service.GroupService
import com.gudoknamu.api.domain.repository.UserRepository
import com.gudoknamu.api.interfaces.rest.dto.CreateGroupRequest
import com.gudoknamu.api.interfaces.rest.dto.GroupResponse
import com.gudoknamu.api.interfaces.rest.dto.MemberApplyResponse
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.security.core.annotation.AuthenticationPrincipal
import org.springframework.security.oauth2.core.user.OAuth2User
import org.springframework.web.bind.annotation.*
import org.springframework.web.server.ResponseStatusException

@RestController
@RequestMapping("/api/groups")
class GroupController(
    private val groupService: GroupService,
    private val userRepository: UserRepository
) {
    @PostMapping
    fun createGroup(
        @AuthenticationPrincipal oAuth2User: OAuth2User?,
        @RequestHeader(value = "user-email", required = false) mockEmail: String?,
        @RequestBody request: CreateGroupRequest
    ): ResponseEntity<GroupResponse> {
        val email = getEmail(oAuth2User, mockEmail)
        val user = userRepository.findByEmail(email).orElseThrow()
        
        val response = groupService.createGroup(user.id!!, request)
        return ResponseEntity.ok(response)
    }

    @GetMapping
    fun getGroups(): ResponseEntity<List<GroupResponse>> {
        val groups = groupService.getAvailableGroups()
        return ResponseEntity.ok(groups)
    }

    @GetMapping("/{id}")
    fun getGroup(@PathVariable id: Long): ResponseEntity<GroupResponse> {
        return try {
            ResponseEntity.ok(groupService.getGroup(id))
        } catch (e: Exception) {
            ResponseEntity.notFound().build()
        }
    }

    @DeleteMapping("/{id}")
    fun deleteGroup(
        @AuthenticationPrincipal oAuth2User: OAuth2User?,
        @RequestHeader(value = "user-email", required = false) mockEmail: String?,
        @PathVariable id: Long
    ): ResponseEntity<Map<String, Any>> {
        val email = getEmail(oAuth2User, mockEmail)
        val user = userRepository.findByEmail(email).orElseThrow()

        return try {
            groupService.deleteGroup(user.id!!, id)
            ResponseEntity.ok(mapOf("success" to true))
        } catch (e: Exception) {
            ResponseEntity.badRequest().body(mapOf("success" to false, "error" to (e.message ?: "Failed to delete group")))
        }
    }

    @PostMapping("/{id}/apply")
    fun applyForGroup(
        @AuthenticationPrincipal oAuth2User: OAuth2User?,
        @RequestHeader(value = "user-email", required = false) mockEmail: String?,
        @PathVariable id: Long
    ): ResponseEntity<MemberApplyResponse> {
        val email = getEmail(oAuth2User, mockEmail)
        val user = userRepository.findByEmail(email).orElseThrow()
        
        return try {
            groupService.applyForGroup(user.id!!, id)
            ResponseEntity.ok(MemberApplyResponse(true, "Successfully applied"))
        } catch (e: Exception) {
            ResponseEntity.badRequest().body(MemberApplyResponse(false, e.message ?: "Failed to apply"))
        }
    }

    @PostMapping("/{groupId}/accept/{memberUserId}")
    fun acceptMember(
        @AuthenticationPrincipal oAuth2User: OAuth2User?,
        @RequestHeader(value = "user-email", required = false) mockEmail: String?,
        @PathVariable groupId: Long,
        @PathVariable memberUserId: Long
    ): ResponseEntity<Map<String, Any>> {
        val email = getEmail(oAuth2User, mockEmail)
        val user = userRepository.findByEmail(email).orElseThrow()

        return try {
            groupService.acceptMember(user.id!!, groupId, memberUserId)
            ResponseEntity.ok(mapOf("success" to true))
        } catch (e: Exception) {
            ResponseEntity.badRequest().body(mapOf("success" to false, "error" to (e.message ?: "Failed to accept")))
        }
    }

    private fun getEmail(oAuth2User: OAuth2User?, mockEmail: String?): String {
        return oAuth2User?.attributes?.get("email") as String? ?: mockEmail
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED)
    }
}
