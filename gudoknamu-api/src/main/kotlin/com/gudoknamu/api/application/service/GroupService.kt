package com.gudoknamu.api.application.service

import com.gudoknamu.api.domain.entity.*
import com.gudoknamu.api.domain.repository.GroupMemberRepository
import com.gudoknamu.api.domain.repository.SubscriptionGroupRepository
import com.gudoknamu.api.domain.repository.UserRepository
import com.gudoknamu.api.interfaces.rest.dto.CreateGroupRequest
import com.gudoknamu.api.interfaces.rest.dto.GroupResponse
import com.gudoknamu.api.interfaces.rest.dto.MemberDto
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.math.BigDecimal
import java.math.RoundingMode

@Service
class GroupService(
    private val groupRepository: SubscriptionGroupRepository,
    private val memberRepository: GroupMemberRepository,
    private val userRepository: UserRepository
) {
    @Transactional
    fun createGroup(userId: Long, request: CreateGroupRequest): GroupResponse {
        val owner = userRepository.findById(userId).orElseThrow()
        
        val group = SubscriptionGroup(
            owner = owner,
            serviceName = request.serviceName,
            totalPrice = request.totalPrice,
            maxMembers = request.maxMembers
        )
        val savedGroup = groupRepository.save(group)
        return mapToResponse(savedGroup)
    }

    @Transactional(readOnly = true)
    fun getAvailableGroups(): List<GroupResponse> {
        val groups = groupRepository.findByStatusOrderByCreatedAtDesc(GroupStatus.RECRUITING)
        return groups.map { mapToResponse(it) }
    }

    @Transactional(readOnly = true)
    fun getGroup(groupId: Long): GroupResponse {
        val group = groupRepository.findById(groupId).orElseThrow()
        return mapToResponse(group)
    }

    @Transactional
    fun applyForGroup(userId: Long, groupId: Long) {
        val user = userRepository.findById(userId).orElseThrow()
        val group = groupRepository.findById(groupId).orElseThrow()

        if (group.owner.id == userId) {
            throw IllegalArgumentException("Owner cannot apply to their own group")
        }

        if (group.status != GroupStatus.RECRUITING) {
            throw IllegalArgumentException("Group is not recruiting")
        }

        if (memberRepository.existsByGroupAndUser(group, user)) {
            throw IllegalArgumentException("Already applied")
        }

        val costPerMember = group.totalPrice.divide(BigDecimal(group.maxMembers), 0, RoundingMode.HALF_UP)
        
        if (user.balance < costPerMember) {
            throw IllegalArgumentException("Insufficient balance")
        }

        // Deduct balance (Escrow holding)
        user.balance = user.balance.subtract(costPerMember)
        userRepository.save(user)

        val member = GroupMember(
            group = group,
            user = user,
            status = MemberStatus.PENDING
        )
        memberRepository.save(member)
    }

    @Transactional
    fun acceptMember(ownerId: Long, groupId: Long, memberUserId: Long) {
        val group = groupRepository.findById(groupId).orElseThrow()
        if (group.owner.id != ownerId) {
            throw IllegalArgumentException("Only owner can accept members")
        }

        val members = memberRepository.findByGroup(group)
        val targetMember = members.find { it.user.id == memberUserId }
            ?: throw IllegalArgumentException("Member application not found")

        if (targetMember.status != MemberStatus.PENDING) {
            throw IllegalArgumentException("Member is not pending")
        }

        val costPerMember = group.totalPrice.divide(BigDecimal(group.maxMembers), 0, RoundingMode.HALF_UP)
        
        targetMember.status = MemberStatus.ACCEPTED
        memberRepository.save(targetMember)

        // Transfer funds to owner
        val owner = group.owner
        owner.balance = owner.balance.add(costPerMember)
        userRepository.save(owner)

        // Check if group is full
        val acceptedCount = members.count { it.status == MemberStatus.ACCEPTED } + 1 // including the newly accepted one
        if (acceptedCount >= group.maxMembers - 1) { // owner is also 1 member
            group.status = GroupStatus.FULL
            groupRepository.save(group)
        }
    }

    @Transactional
    fun deleteGroup(userId: Long, groupId: Long) {
        val group = groupRepository.findById(groupId).orElseThrow()
        if (group.owner.id != userId) {
            throw IllegalArgumentException("Only owner can delete the group")
        }

        val members = memberRepository.findByGroup(group)
        if (members.isNotEmpty()) {
            throw IllegalArgumentException("Cannot delete group with existing members")
        }

        groupRepository.delete(group)
    }

    private fun mapToResponse(group: SubscriptionGroup): GroupResponse {
        val costPerMember = group.totalPrice.divide(BigDecimal(group.maxMembers), 0, RoundingMode.HALF_UP)
        val members = memberRepository.findByGroup(group)
        val currentMembers = members.count { it.status == MemberStatus.ACCEPTED } + 1 // owner counts as 1
        
        val memberDtos = members.map { 
            MemberDto(userId = it.user.id!!, name = it.user.name, status = it.status.name)
        }

        return GroupResponse(
            id = group.id!!,
            ownerId = group.owner.id!!,
            ownerName = group.owner.name,
            serviceName = group.serviceName,
            totalPrice = group.totalPrice,
            costPerMember = costPerMember,
            maxMembers = group.maxMembers,
            currentMembers = currentMembers,
            status = group.status.name,
            members = memberDtos
        )
    }
}
