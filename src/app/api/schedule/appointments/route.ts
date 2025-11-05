import prisma from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {

    const { searchParams } = request.nextUrl

    const userId = searchParams.get("userId") as string
    const date = searchParams.get("date") as string

    if (!userId || userId === "null" || !date || date === "null") {
        return NextResponse.json({
            message: "Nenhum agendamento encontrado."
        }, {
            status: 400
        });
    }

    try {
        const [year, month, day] = date.split("-").map(Number);

        const startDate = new Date(Date.UTC(year, month - 1, day, 0, 0, 0));
        const endDate = new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999));

        const user = await prisma.user.findFirst({
            where: {
                id: userId
            }
        });

        if (!user) {
            return NextResponse.json({
                message: "Nenhum agendamento encontrado."
            }, {
                status: 400
            });
        }

        const appointments = await prisma.appointment.findMany({
            where: {
                userId: user.id,
                appointmentDate: {
                    gte: startDate,
                    lte: endDate
                }
            },
            include: {
                service: true
            }
        });

        const blockedTimeSlots = new Set<string>();

        for (const appointment of appointments) {
            const requiredSlots = Math.ceil(appointment.service.duration / 30);
            const startIndex = user.times.indexOf(appointment.appointmentTime);

            if (startIndex !== -1) {
                for (let i = 0; i < requiredSlots; i++) {
                    const blockedTimeSlot = user.times[startIndex + i];
                    if (blockedTimeSlots) {
                        blockedTimeSlots.add(blockedTimeSlot);
                    }
                }
            }
        }

        const blockedTimeSlotsArray = Array.from(blockedTimeSlots);

        return NextResponse.json({
            ok: true,
            blockedTimeSlots: blockedTimeSlotsArray
        });
    } catch (err) {
        return NextResponse.json({
            message: "Erro ao buscar agendamentos."
        }, {
            status: 500
        });
    }
}