"use server"

import prisma from "@/lib/prisma";

export async function getTimesUser(userId: string) {
    if (!userId) {
        return {
            times: [],
            userId: userId

        }
    }

    try {
        const user = await prisma.user.findFirst({
            where: {
                id: userId
            },
            select: {
                times: true
            }
        })

        return {
            times: user?.times || [],
            userId: userId
        }

    } catch (err) {
        return {
            times: [],
            userId: userId
        }
    }
}