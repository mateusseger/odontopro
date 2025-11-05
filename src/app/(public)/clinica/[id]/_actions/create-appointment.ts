"use server"

import prisma from "@/lib/prisma";
import { z } from "zod";

const formSchema = z.object({
    name: z.string().min(1, "O nome é obrigatório"),
    email: z.email("O e-mail é obrigatório"),
    phone: z.string().min(1, "O telefone é obrigatório"),
    date: z.date(),
    time: z.string().min(1, "O horário é obrigatório"),
    serviceId: z.string().min(1, "O serviço é obrigatório"),
    userId: z.string().min(1, "O usuário é obrigatório"),
});

type FormData = z.infer<typeof formSchema>;

export async function createAppointment(formData: FormData) {
    const schema = formSchema.safeParse(formData);

    if (!schema.success) {
        return {
            error: schema.error.issues[0].message
        }
    }

    try {
        const selectedDate = new Date(formData.date);

        const year = selectedDate.getFullYear();
        const month = selectedDate.getMonth();
        const day = selectedDate.getDate();

        const appointmentDate = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));

        const newAppointment = await prisma.appointment.create({
            data: {
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                appointmentDate: appointmentDate,
                appointmentTime: formData.time,
                serviceId: formData.serviceId,
                userId: formData.userId,
            }
        });

        return {
            data: newAppointment
        }

    } catch (err) {
        return {
            error: "Erro ao criar agendamento."
        }
    }

}