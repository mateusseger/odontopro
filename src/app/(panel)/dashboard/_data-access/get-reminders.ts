"use server"

import prisma from "@/lib/prisma"

export async function getReminders(userId: string) {
    if (!userId) {
        return []
    }

    try {
        const reminders = await prisma.reminder.findMany({
            where: {
                userId
            },
            orderBy: {
                createdAt: "desc"
            }
        })

        return reminders
    } catch (err) {
        return []
    }
}