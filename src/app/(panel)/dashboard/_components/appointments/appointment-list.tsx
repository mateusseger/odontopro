"use client"

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSearchParams } from "next/navigation"
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Prisma } from "@/generated/prisma/client";
import { format, parse } from "date-fns";
import { Eye, X } from "lucide-react";
import { cancelAppointment } from "../../_actions/cancel-appointment";
import { toast } from "sonner";
import { useState, useEffect, useRef } from "react";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { DialogAppointment } from "./dialog-appointment";
import { ButtonDatePickerAppointment } from "./button-date";
import { cn } from "@/lib/utils";

export type AppointmentWithService = Prisma.AppointmentGetPayload<{
    include: { service: true }
}>;

interface AppointmentListProps {
    times: string[]
}

export function AppointmentList({ times }: AppointmentListProps) {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState<AppointmentWithService | null>(null);
    const firstNotPastRef = useRef<HTMLDivElement>(null);

    const searchParams = useSearchParams();
    const date = searchParams.get("date");

    const queryClient = useQueryClient();

    const { data: appointments, isLoading, refetch } = useQuery({
        queryKey: ["get-appointments", date],
        queryFn: async () => {
            let activeDate = date;

            if (!activeDate) {
                const today = format(new Date(), "yyyy-MM-dd");
                activeDate = today;
            }

            const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/user/appointments?date=${activeDate}`);

            if (!response.ok) {
                return []
            }

            return response.json() as Promise<AppointmentWithService[]>;
        },
        staleTime: 1000 * 20, // 20 seconds
        refetchInterval: 1000 * 60 // 1 minute
    })

    const occupantMap: Record<string, AppointmentWithService> = {};

    if (appointments && appointments.length > 0) {
        for (const appointment of appointments) {
            const requiredSlots = Math.ceil(appointment.service.duration / 30);

            const startIndex = times.indexOf(appointment.appointmentTime);

            if (startIndex !== -1) {
                for (let i = 0; i < requiredSlots; i++) {
                    const slotIndex = startIndex + i;

                    if (slotIndex < times.length) {
                        occupantMap[times[slotIndex]] = appointment;
                    }
                }
            }
        }
    }

    async function handleCancelAppointment(appointmentId: string) {
        const response = await cancelAppointment({ appointmentId });

        if (response.error) {
            toast.error(response.error);
            return;
        }

        queryClient.invalidateQueries({ queryKey: ["get-appointments", date] });
        await refetch();
        toast.success(response.data);
    }

    function isSlotInPast(slot: string): boolean {
        const activeDate = date || format(new Date(), "yyyy-MM-dd");
        const slotDateTime = parse(`${activeDate} ${slot}`, "yyyy-MM-dd HH:mm", new Date());

        return slotDateTime.getTime() < Date.now();
    }

    useEffect(() => {
        if (!isLoading && firstNotPastRef.current) {
            const element = firstNotPastRef.current;
            const scrollParent = element.closest('[data-radix-scroll-area-viewport]');

            if (scrollParent) {
                const elementTop = element.offsetTop;
                const scrollTop = elementTop - (scrollParent.clientHeight / 2) + (element.clientHeight / 2);

                scrollParent.scrollTo({
                    top: scrollTop,
                    behavior: "smooth"
                });
            }
        }
    }, [isLoading, date]);

    return (
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-xl md:text-2xl font-bold">
                        Agendamentos
                    </CardTitle>

                    <ButtonDatePickerAppointment />
                </CardHeader>

                <CardContent>
                    <ScrollArea className="h-[calc(100vh-20rem)] lg:h-[calc(100vh-15rem)] pr-4">
                        {isLoading ? (
                            <p>Carregando agendamentos...</p>
                        ) : (
                            times.map((slot, index) => {
                                const occupant = occupantMap[slot];
                                const isPast = isSlotInPast(slot);

                                // Verifica se é o primeiro slot não passado (disponível ou com agendamento)
                                const isFirstNotPast = !isPast && times.slice(0, index).every(s => isSlotInPast(s));

                                if (occupant) {
                                    return (
                                        <div
                                            key={slot}
                                            ref={isFirstNotPast ? firstNotPastRef : null}
                                            className={cn("flex items-center py-2 border-t last:border-b border-l-5 border-l-blue-500 pl-2", {
                                                "bg-gray-50 opacity-60": isPast
                                            })}>
                                            <div className="w-16 text-sm font-semibold">{slot}</div>
                                            <div className="flex-1 text-sm">
                                                <div className="font-semibold">{occupant.name}</div>
                                                <div className="text-sm text-gray-500">{occupant.phone}</div>
                                            </div>

                                            <div className="ml-auto">
                                                <div className="flex">

                                                    <DialogTrigger asChild>
                                                        <Button variant="ghost" size="icon" onClick={() => setSelectedAppointment(occupant)}>
                                                            <Eye className="w-4 h-4" />
                                                        </Button>
                                                    </DialogTrigger>

                                                    <Button variant="ghost" size="icon" onClick={() => handleCancelAppointment(occupant.id)}>
                                                        <X className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                }

                                if (isPast) {
                                    return (
                                        <div key={slot} className="flex items-center py-2 border-t last:border-b border-l-5 border-l-gray-500 pl-2 bg-gray-50 opacity-60">
                                            <div className="w-16 text-sm font-semibold text-gray-500">{slot}</div>
                                            <div className="flex-1 text-sm text-gray-500">Horário encerrado</div>
                                        </div>
                                    )
                                }

                                return (
                                    <div
                                        key={slot}
                                        ref={isFirstNotPast ? firstNotPastRef : null}
                                        className="flex items-center py-2 border-t last:border-b border-l-5 border-l-emerald-500 pl-2">

                                        <div className="w-16 text-sm font-semibold">{slot}</div>
                                        <div className="flex-1 text-sm">Horário disponível</div>

                                    </div>
                                )
                            })
                        )}
                    </ScrollArea>
                </CardContent>

            </Card>

            <DialogAppointment appointment={selectedAppointment} />
        </Dialog>
    )
}