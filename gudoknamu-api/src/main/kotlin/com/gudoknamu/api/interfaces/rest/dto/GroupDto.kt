package com.gudoknamu.api.interfaces.rest.dto

import java.math.BigDecimal

data class CreateGroupRequest(
    val serviceName: String,
    val totalPrice: BigDecimal,
    val maxMembers: Int
)

data class GroupResponse(
    val id: Long,
    val ownerId: Long,
    val ownerName: String,
    val serviceName: String,
    val totalPrice: BigDecimal,
    val costPerMember: BigDecimal,
    val maxMembers: Int,
    val currentMembers: Int,
    val status: String,
    val members: List<MemberDto> = emptyList()
)

data class MemberDto(
    val userId: Long,
    val name: String,
    val status: String
)

data class MemberApplyResponse(
    val success: Boolean,
    val message: String
)
