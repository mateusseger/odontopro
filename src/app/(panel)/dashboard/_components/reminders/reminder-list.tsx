"use client"

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Reminder } from "@/generated/prisma/client";
import { Plus, Trash } from "lucide-react";
import { deleteReminder } from "../../_actions/delete-reminder";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ReminderContent } from "./reminder-content";
import { useState } from "react";

interface ReminderListProps {
    reminders: Reminder[];
}

export function ReminderList({ reminders }: ReminderListProps) {
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    async function handleDeleteReminder(reminderId: string) {
        const response = await deleteReminder({ reminderId });

        if (response.error) {
            toast.error(response.error);
            return;
        }

        toast.success(response.data);
    }

    return (
        <div className="flex flex-col gap3">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-xl md:text-2xl font-bold">Lembretes</CardTitle>

                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline" size="sm" className="w-9 p-0">
                                <Plus className="w-5 h-5" />
                            </Button>
                        </DialogTrigger>

                        <DialogContent className="sm:max-w-[425px]">
                            <DialogHeader>
                                <DialogTitle>Novo Lembrete</DialogTitle>
                                <DialogDescription>Criar um novo lembrete para suas tarefas importantes.</DialogDescription>
                            </DialogHeader>
                            <ReminderContent closeDialog={() => { setIsDialogOpen(false) }} />
                        </DialogContent>
                    </Dialog>
                </CardHeader>

                <CardContent>
                    {reminders.length === 0 && (
                        <p className="text-sm text-gray-500">Nenhum lembrete encontrado.</p>
                    )}
                    <ScrollArea className="h-[340px] pr-4 w-full flex-1">
                        {reminders.map((reminder) => (
                            <article
                                key={reminder.id}
                                className="flex flex-wrap flew-row items-center justify-between py-2 bg-yellow-100 mb-2 px-4 rounded-md shadow-sm"
                            >
                                <p className="text-sm lg:text-base">{reminder.message}</p>
                                <Button
                                    className="bg-red-500 hover:bg-red-400 rounded-full p-2"
                                    size="sm"
                                    onClick={() => handleDeleteReminder(reminder.id)}
                                >
                                    <Trash className="w-4 h-4 text-white" />
                                </Button>
                            </article>
                        ))}
                    </ScrollArea>
                </CardContent>
            </Card>

        </div>
    )
}