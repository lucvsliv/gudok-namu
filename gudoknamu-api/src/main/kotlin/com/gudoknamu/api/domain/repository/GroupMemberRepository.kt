package com.gudoknamu.api.domain.repository

import com.gudoknamu.api.domain.entity.GroupMember
import com.gudoknamu.api.domain.entity.SubscriptionGroup
import com.gudoknamu.api.domain.entity.User
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface GroupMemberRepository : JpaRepository<GroupMember, Long> {
    fun findByGroup(group: SubscriptionGroup): List<GroupMember>
    fun existsByGroupAndUser(group: SubscriptionGroup, user: User): Boolean
}
