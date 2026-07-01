package com.gudoknamu.api.domain.repository

import com.gudoknamu.api.domain.entity.MonthlySpending
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.stereotype.Repository

@Repository
interface MonthlySpendingRepository : JpaRepository<MonthlySpending, Long> {
    fun findByUserIdOrderByYearDescMonthDesc(userId: Long): List<MonthlySpending>
    fun findByUserIdAndYearAndMonth(userId: Long, year: Int, month: Int): MonthlySpending?
}
