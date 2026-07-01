package com.gudoknamu.api

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.scheduling.annotation.EnableScheduling

@SpringBootApplication
@EnableScheduling
class GudoknamuApiApplication

fun main(args: Array<String>) {
	runApplication<GudoknamuApiApplication>(*args)
}
