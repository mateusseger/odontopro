"use server"

import getSession from "@/lib/getSession"
import prisma from "@/lib/prisma"
import { revalidatePath } from "next/cache"
import { z } from "zod"

const formSchema = z.object({
    name: z.string().min(1, "O nome do serviço é obrigatório"),
    price: z.number().positive("O preço deve ser um número positivo"),
    duration: z.number()
})

type FormSchema = z.infer<typeof formSchema>

export async function createService(formData: FormSchema) {
    const session = await getSession()

    if (!session?.user?.id) {
        return {
            error: "Falha ao cadastrar serviço"
        }
    }

    const schema = formSchema.safeParse(formData);

    if (!schema.success) {
        return {
            error: schema.error.issues[0].message
        }
    }

    try {
        const newService = await prisma.service.create({
            data: {
                name: formData.name,
                price: formData.price,
                duration: formData.duration < 30 ? 30 : formData.duration,
                userId: session.user.id
            }
        })

        revalidatePath("/dashboard/services");

        return {
            data: newService
        }

    } catch (err) {
        return {
            error: "Falha ao cadastrar serviço"
        }
    }
}