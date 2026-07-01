package com.gudoknamu.api.domain.repository

import com.gudoknamu.api.domain.entity.SubscriptionGroup
import com.gudoknamu.api.domain.entity.GroupStatus
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface SubscriptionGroupRepository : JpaRepository<SubscriptionGroup, Long> {
    fun findByStatusOrderByCreatedAtDesc(status: GroupStatus): List<SubscriptionGroup>
}
