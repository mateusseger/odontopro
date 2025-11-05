"use client"

import { useState } from "react"
import { ProfileFormData, useProfileForm } from "./profile-form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import Image from "next/image"
import imgTest from "../../../../../../public/foto1.png"
import { Button } from "@/components/ui/button"
import { ArrowRight, LogOut } from "lucide-react"
import { cn } from "@/lib/utils"
import type { User, Subscription } from "@/generated/prisma/client";
import { updateProfile } from "../_actions/update-profile"
import { formatPhone, extractPhoneNumber } from "@/utils/format-phone"
import { toast } from "sonner"
import { signOut, useSession } from "next-auth/react"
import { useRouter } from "next/navigation"

type UserWithSubscription = User & {
    subscription: Subscription | null;
};

interface ProfileContentProps {
    user: UserWithSubscription
}

export function ProfileContent({ user }: ProfileContentProps) {
    const router = useRouter();
    const [selectedTimeSlots, setSelectedTimeSlots] = useState<string[]>(user.times || [])
    const [dialogIsOpen, setDialogIsOpen] = useState(false)
    const { update } = useSession()

    const form = useProfileForm({
        name: user.name,
        address: user.address,
        phone: user.phone,
        status: user.status,
        timeZone: user.timeZone,
    })

    function generateTimeSlots(): string[] {
        const timeSlots: string[] = []

        for (let hour = 0; hour < 24; hour++) {
            const hourString = hour.toString().padStart(2, "0")
            timeSlots.push(`${hourString}:00`, `${hourString}:30`)
        }

        return timeSlots;
    }

    const timeSlots = generateTimeSlots();

    function toggleTimeSlot(timeSlot: string) {
        setSelectedTimeSlots((prev) => prev.includes(timeSlot) ? prev.filter((slot) => slot !== timeSlot) : [...prev, timeSlot].sort())
    }

    const timeZones = Intl.supportedValuesOf('timeZone').filter(tz =>
        tz.startsWith('America/Sao_Paulo') ||
        tz.startsWith('America/Fortaleza') ||
        tz.startsWith('America/Recife') ||
        tz.startsWith('America/Bahia') ||
        tz.startsWith('America/Belem') ||
        tz.startsWith('America/Manaus') ||
        tz.startsWith('America/Cuiaba') ||
        tz.startsWith('America/Boa_Vista')
    )

    async function onSubmit(values: ProfileFormData) {

        const response = await updateProfile({
            name: values.name,
            address: values.address,
            phone: extractPhoneNumber(values.phone || ""),
            status: values.status === 'active' ? true : false,
            timeZone: values.timeZone,
            times: selectedTimeSlots || []
        });

        if (response.error) {
            toast.error(response.error)
            return;
        }

        toast.success(response.data)
    }

    async function handleLogout() {
        await signOut()
        await update();
        router.replace('/')
    }

    return (
        <div className="mx-auto">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-xl md:text-2xl font-bold">Meu Perfil</CardTitle>
                                <Button onClick={handleLogout} variant="destructive">
                                    <LogOut />
                                    Sair
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex justify-center">
                                <div className="bg-gray-200 relative h-40 w-40 rounded-full overflow-hidden">
                                    <Image
                                        src={user.image ? user.image : imgTest}
                                        alt="Foto de Perfil"
                                        fill
                                        className="object-cover"
                                    />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="font-semibold">Nome completo</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Digite o nome da clínica..." {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="address"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="font-semibold">Endereço completo</FormLabel>
                                            <FormControl>
                                                <Input placeholder="Digite o endereço da clínica..." {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="phone"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="font-semibold">Telefone</FormLabel>
                                            <FormControl>
                                                <Input
                                                    placeholder="Digite o telefone da clínica..." {...field}
                                                    onChange={(e) => {
                                                        const formattedValue = formatPhone(e.target.value)
                                                        field.onChange(formattedValue)
                                                    }}
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="status"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="font-semibold">Status</FormLabel>
                                            <FormControl>
                                                <Select
                                                    onValueChange={field.onChange}
                                                    defaultValue={field.value}
                                                >
                                                    <SelectTrigger className="w-full">
                                                        <SelectValue placeholder="Selecione o status da clínica..." />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="active">Ativo (Clínica aberta)</SelectItem>
                                                        <SelectItem value="inactive">Inativo (Clínica fechada)</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <div className="space-y-2">
                                    <Label className="font-semibold">
                                        Configurar horários da clínica
                                    </Label>

                                    <Dialog open={dialogIsOpen} onOpenChange={setDialogIsOpen}>
                                        <DialogTrigger asChild>
                                            <Button variant="outline" className="w-full justify-between">
                                                Clique aqui para selecionar os horários
                                                <ArrowRight className="w-5 h-5" />
                                            </Button>
                                        </DialogTrigger>

                                        <DialogContent>
                                            <DialogHeader>
                                                <DialogTitle>Horários da clínica</DialogTitle>
                                                <DialogDescription>
                                                    Selecione abaixo os horários de funcionamento da clínica.
                                                </DialogDescription>
                                            </DialogHeader>

                                            <section>
                                                <div className="grid grid-cols-5 gap-2">
                                                    {timeSlots.map((timeSlot) => (
                                                        <Button
                                                            key={timeSlot}
                                                            variant="outline"
                                                            className={cn("h-10", selectedTimeSlots.includes(timeSlot) && "border-2 border-emerald-500 text-primary")}
                                                            onClick={() => toggleTimeSlot(timeSlot)}
                                                        >
                                                            {timeSlot}
                                                        </Button>
                                                    ))}
                                                </div>
                                            </section>

                                            <Button
                                                className="w-full"
                                                onClick={() => setDialogIsOpen(false)}
                                            >
                                                Fechar
                                            </Button>
                                        </DialogContent>
                                    </Dialog>
                                </div>

                                <FormField
                                    control={form.control}
                                    name="timeZone"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="font-semibold">Fuso horário</FormLabel>
                                            <FormControl>
                                                <Select
                                                    onValueChange={field.onChange}
                                                    defaultValue={field.value}
                                                >
                                                    <SelectTrigger className="w-full">
                                                        <SelectValue placeholder="Selecione seu fuso horário..." />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {timeZones.map((tz) => (
                                                            <SelectItem key={tz} value={tz}>
                                                                {tz}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <Button
                                    type="submit"
                                    className="w-full bg-emerald-500 hover:bg-emerald-400 mt-4"
                                >
                                    Salvar alterações
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </form>
            </Form>
        </div>
    )
}