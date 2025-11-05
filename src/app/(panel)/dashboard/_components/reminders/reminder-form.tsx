"use client"

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

export const reminderFormSchema = z.object({
    message: z.string().min(1, "A mensagem é obrigatória"),
})

export type ReminderFormData = z.infer<typeof reminderFormSchema>;

export function useReminderForm() {
    return useForm<ReminderFormData>({
        resolver: zodResolver(reminderFormSchema),
        defaultValues: {
            message: "",
        },
    });
}