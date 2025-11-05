"use client";

import Image from "next/image";
import imgTest from "../../../../../../public/foto1.png";
import { MapPin } from "lucide-react";
import { Prisma } from "@/generated/prisma/client";
import { useAppointmentForm } from "./schedule-form";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { formatPhone } from "@/utils/format-phone";
import { DateTimePicker } from "./date-picker";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useCallback, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { ScheduleTimeList } from "./schedule-time-list";
import { toast } from "sonner";
import { createAppointment } from "../_actions/create-appointment";

type UserWithServiceAndSubscription = Prisma.UserGetPayload<{
    include: {
        services: true;
        subscription: true;
    };
}>;

export interface TimeSlot {
    time: string;
    available: boolean;
}

export function ScheduleContent({ user }: { user: UserWithServiceAndSubscription }) {
    const form = useAppointmentForm();

    const selectedDate = form.watch("date");
    const selectedServiceId = form.watch("serviceId");

    const [selectedTime, setSelectedTime] = useState("");
    const [availableTimeSlots, setAvailableTimeSlots] = useState<TimeSlot[]>([]);
    const [blockedTimeSlots, setBlockedTimeSlots] = useState<string[]>([]);
    const [isLoadingTimeSlots, setIsLoadingTimeSlots] = useState(false);

    const fetchBlockedTimeSlots = useCallback(async (date: Date): Promise<string[]> => {
        setIsLoadingTimeSlots(true);

        try {
            const dateString = date.toISOString().split("T")[0];
            const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/schedule/appointments?userId=${user.id}&date=${dateString}`);
            const data = await response.json();
            setIsLoadingTimeSlots(false);

            return data.blockedTimeSlots;
        } catch (err) {
            setIsLoadingTimeSlots(false);
            return [];
        }
    }, [user.id]);

    useEffect(() => {
        if (selectedDate) {
            fetchBlockedTimeSlots(selectedDate).then((blocked) => {
                setBlockedTimeSlots(blocked);

                const times = user.times || [];

                const finalTimeSlots = times.map((time) => ({
                    time,
                    available: !blocked.includes(time)
                }));

                setAvailableTimeSlots(finalTimeSlots);

                // Verifica se o horário selecionado ainda está disponível
                const stillAvailable = finalTimeSlots.find(slot =>
                    slot.time === selectedTime && slot.available
                );

                if (!stillAvailable) {
                    setSelectedTime("");
                }
            });
        }

    }, [selectedDate, selectedTime, selectedServiceId, user.times, fetchBlockedTimeSlots]);

    async function handleRegisterAppointment(formData: any) {
        if (!selectedTime) {
            toast.error("Por favor, selecione um horário para o agendamento.");
            return;
        }

        const response = await createAppointment({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            date: formData.date,
            time: selectedTime,
            serviceId: formData.serviceId,
            userId: user.id,
        });

        if (response.error) {
            toast.error(response.error);
            return;
        }

        toast.success("Agendamento realizado com sucesso!");
        form.reset();
        setSelectedTime("");
        selectedDate.setDate(new Date().getDate());
    }

    return (
        <div className="min-h-screen flex flex-col">

            <div className="h-32 bg-emerald-500" />

            <section className="container mx-auto px-4 -mt-16">
                <div className="max-w-2xl mx-auto">
                    <article className="flex flex-col items-center">
                        <div className="relative w-48 h-48 rounded-full overflow-hidden border-4 border-white mb-6">
                            <Image
                                src={user.image ? user.image : imgTest}
                                alt="Foto de perfil"
                                className="object-cover"
                                fill
                            />
                        </div>

                        <h1 className="text-2xl font-bold mb-2">{user.name}</h1>
                        <div className="flex items-center gap-1">
                            <MapPin className="w-5 h-5" />
                            <span>{user.address || "Endereço não informado"}</span>
                        </div>
                    </article>
                </div>
            </section>

            <section className="max-w-2xl mx-auto w-full mt-6">
                <Form {...form}>
                    <form className="mx-2 space-y-6 bg-white p-6 border rounded-md shadow-sm mb-12" onSubmit={form.handleSubmit(handleRegisterAppointment)}>

                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem className="my-4">
                                    <FormLabel className="font-semibold">Nome completo:</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Digite o seu nome..." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem className="my-4">
                                    <FormLabel className="font-semibold">E-mail:</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Digite o seu e-mail..." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="phone"
                            render={({ field }) => (
                                <FormItem className="my-4">
                                    <FormLabel className="font-semibold">Telefone:</FormLabel>
                                    <FormControl>
                                        <Input placeholder="(XX) XXXXX-XXXX" {...field} onChange={(e) => {
                                            const formattedValue = formatPhone(e.target.value)
                                            field.onChange(formattedValue)
                                        }} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="date"
                            render={({ field }) => (
                                <FormItem className="flex items-center">
                                    <FormLabel className="font-semibold">Data do agendamento:</FormLabel>
                                    <FormControl>
                                        <DateTimePicker
                                            className="w-full rounded border p-2"
                                            initialDate={new Date()}
                                            onChange={(date) => {
                                                if (date) {
                                                    field.onChange(date);
                                                    setSelectedTime("");
                                                }
                                            }}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="serviceId"
                            render={({ field }) => (
                                <FormItem className="flex items-center">
                                    <FormLabel className="font-semibold">Serviço:</FormLabel>
                                    <FormControl>

                                        <Select
                                            onValueChange={(value) => {
                                                field.onChange(value);
                                                setSelectedTime("");
                                            }}
                                            value={field.value}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Selecione um serviço" />
                                            </SelectTrigger>

                                            <SelectContent>
                                                {user.services.map((service) => (
                                                    <SelectItem key={service.id} value={service.id}>
                                                        {service.name} - R$ {service.price.toFixed(2).replace(".", ",")}
                                                        &nbsp;({Math.floor(service.duration / 60)}h{service.duration % 60}min)
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>

                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        {selectedServiceId && (
                            <div className="space-y-2">
                                <Label className="font-semibold">Horários disponíveis:</Label>
                                <div className="bg-gray-100 p-4 rounded-lg">
                                    {isLoadingTimeSlots ? (
                                        <p>Carregando horários...</p>
                                    ) : availableTimeSlots.length === 0 ? (
                                        <p>Nenhum horário disponível</p>
                                    ) : (
                                        <ScheduleTimeList
                                            onSelectTime={(time) => setSelectedTime(time)}
                                            userTimes={user.times}
                                            blockedTimeSlots={blockedTimeSlots}
                                            availableTimeSlots={availableTimeSlots}
                                            selectedDate={selectedDate}
                                            selectedTime={selectedTime}
                                            requiredSlots={user.services.find(service => service.id === selectedServiceId) ? Math.ceil(user.services.find(service =>
                                                service.id === selectedServiceId)!.duration / 30) : 1
                                            }
                                        />
                                    )}
                                </div>
                            </div>
                        )}

                        {user.status ? (
                            <Button
                                type="submit"
                                className="w-full bg-emerald-500 hover:bg-emerald-400"
                                disabled={!form.watch("name") || !form.watch("email") || !form.watch("phone") || !form.watch("serviceId")}
                            >Realizar agendamento</Button>
                        ) : (
                            <p className="bg-red-500 text-white text-center px-4 py-2 rounded-md">Estabelecimento fechado neste momento.</p>
                        )}
                    </form>
                </Form>
            </section>
        </div>
    );
}