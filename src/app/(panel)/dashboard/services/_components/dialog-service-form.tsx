"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useForm } from 'react-hook-form'

interface UseDialogServiceFormProps {
    initialValues: {
        name: string
        price: string
        hours: string
        minutes: string
    } | null
}

const serviceFormSchema = z.object({
    name: z.string().min(1, "O nome do serviço é obrigatório"),
    price: z.string().min(1, "O preço deve ser um número positivo"),
    hours: z.string(),
    minutes: z.string()
})


export type DialogServiceFormData = z.infer<typeof serviceFormSchema>

export function useDialogServiceForm({ initialValues }: UseDialogServiceFormProps) {
    return useForm<DialogServiceFormData>({
        resolver: zodResolver(serviceFormSchema),
        defaultValues: initialValues || {
            name: '',
            price: '',
            hours: '',
            minutes: ''
        }
    })
}