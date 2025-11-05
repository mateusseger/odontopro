"use server"

import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import getSession from "@/lib/getSession";

const formSchema = z.object({
    message: z.string().min(1, "A mensagem do lembrete é obrigatória"),
});

type FormSchema = z.infer<typeof formSchema>;


export async function createReminder(formData: FormSchema) {

    const session = await getSession();

    if (!session?.user?.id) {
        return {
            error: "Não foi possível cadastrar o lembrete",
        }
    }

    const schema = formSchema.safeParse(formData);

    if (!schema.success) {
        return {
            error: schema.error.issues[0].message,
        }
    }

    try {
        await prisma.reminder.create({
            data: {
                message: schema.data.message,
                userId: session?.user?.id,
            },
        });

        revalidatePath("/dashboard");

        return {
            data: "Lembrete cadastrado com sucesso",
        }

    } catch (err) {
        return {
            error: "Não foi possível cadastrar o lembrete",
        }
    }
}