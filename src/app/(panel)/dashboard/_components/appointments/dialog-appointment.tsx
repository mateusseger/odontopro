import { DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AppointmentWithService } from "./appointment-list";
import { format } from "date-fns";
import { formatCurrency } from "@/utils/format-currency";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import { extractPhoneNumber } from "@/utils/format-phone";

interface DialogAppointmentProps {
    appointment: AppointmentWithService | null;
}

function openWhatsApp(phone: string) {
    const phoneNumber = extractPhoneNumber(phone);
    window.open(`https://wa.me/55${phoneNumber}`, '_blank');
}

export function DialogAppointment({ appointment }: DialogAppointmentProps) {
    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Detalhes do agendamento</DialogTitle>
                <DialogDescription>Informações sobre o agendamento selecionado</DialogDescription>
            </DialogHeader>

            <div className="py-4">
                {appointment && (
                    <article>
                        <p><span className="font-semibold">Data:</span> {new Intl.DateTimeFormat("pt-BR", {
                            timeZone: "UTC",
                            year: "numeric",
                            month: "2-digit",
                            day: "2-digit"
                        }).format(new Date(appointment.appointmentDate))}</p>
                        <p className="mb-2"><span className="font-semibold">Horário:</span> {appointment.appointmentTime}</p>
                        <p><span className="font-semibold">Nome:</span> {appointment.name}</p>
                        <p><span className="font-semibold">Telefone:</span> {appointment.phone}</p>
                        <p><span className="font-semibold">E-mail:</span> {appointment.email}</p>

                        <section className="bg-gray-200 mt-4 p-2 rounded-md">
                            <p><span className="font-semibold">Serviço:</span> {appointment.service.name}</p>
                            <p><span className="font-semibold">Duração:</span> {appointment.service.duration} minutos</p>
                            <p><span className="font-semibold">Valor:</span> {formatCurrency(appointment.service.price)}</p>
                        </section>
                        <p className="text-sm text-gray-500 mt-1">Agendamento criado via link em {format(appointment.createdAt, "dd/MM/yyyy 'às' HH:mm")}</p>
                    </article>
                )}
            </div>

            <Button
                onClick={() => appointment?.phone && openWhatsApp(appointment.phone)}
                disabled={!appointment?.phone}
                className="w-full bg-green-600 hover:bg-green-500 text-white"
            >
                <MessageCircle className="h-4 w-4" />
                Conversar no WhatsApp
            </Button>
        </DialogContent>
    )
}