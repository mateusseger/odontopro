"use server"

import getSession from "@/lib/getSession";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const formSchema = z.object({
    reminderId: z.string().min(1, "ID do lembrete é obrigatório"),
});

type FormSchema = z.infer<typeof formSchema>;

export async function deleteReminder(formData: FormSchema) {
    const session = await getSession();

    if (!session?.user?.id) {
        return {
            error: "Não foi possível deletar o lembrete",
        }
    }

    const schema = formSchema.safeParse(formData);

    if (!schema.success) {
        return {
            error: schema.error.issues[0].message,
        }
    }

    try {
        await prisma.reminder.delete({
            where: {
                id: schema.data.reminderId,
                userId: session?.user?.id,
            },
        });

        revalidatePath("/dashboard");

        return {
            data: "Lembrete deletado com sucesso",
        }

    } catch (err) {
        return {
            error: "Não foi possível deletar o lembrete",
        }
    }
}