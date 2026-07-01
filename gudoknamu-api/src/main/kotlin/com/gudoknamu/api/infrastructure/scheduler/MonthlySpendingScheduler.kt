package com.gudoknamu.api.infrastructure.scheduler

import com.gudoknamu.api.application.service.StatsService
import org.slf4j.LoggerFactory
import org.springframework.scheduling.annotation.Scheduled
import org.springframework.stereotype.Component
import java.time.LocalDate

@Component
class MonthlySpendingScheduler(
    private val statsService: StatsService
) {
    private val log = LoggerFactory.getLogger(javaClass)

    // Run at 18:00 (6 PM) on the last day of every month
    @Scheduled(cron = "0 0 18 L * ?")
    fun calculateMonthlySpendings() {
        val today = LocalDate.now()
        log.info("Starting monthly spending calculation for year: ${today.year}, month: ${today.monthValue}")
        
        try {
            statsService.calculateAndSaveMonthlySpendings(today.year, today.monthValue)
            log.info("Successfully completed monthly spending calculation")
        } catch (e: Exception) {
            log.error("Failed to calculate monthly spendings", e)
        }
    }
}
