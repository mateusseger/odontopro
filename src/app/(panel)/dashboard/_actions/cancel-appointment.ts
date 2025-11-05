"use server"

import prisma from "@/lib/prisma";
import { z } from "zod";
import getSession from "@/lib/getSession";

const formSchema = z.object({
    appointmentId: z.string().min(1, "O ID do agendamento é obrigatório"),
});

type FormSchema = z.infer<typeof formSchema>;

export async function cancelAppointment(formData: FormSchema) {
    const schema = formSchema.safeParse(formData);

    if (!schema.success) {
        return {
            error: schema.error.issues[0].message,
        }
    }

    const session = await getSession();

    if (!session?.user?.id) {
        return {
            error: "Não foi possível cancelar o agendamento",
        }
    }

    try {
        await prisma.appointment.delete({
            where: {
                id: formData.appointmentId,
                userId: session.user.id,
            },
        });

        return {
            data: "Agendamento cancelado com sucesso",
        }
    } catch (error) {
        return {
            error: "Não foi possível cancelar o agendamento",
        }
    }
}