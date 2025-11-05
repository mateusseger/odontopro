"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Pencil, Plus, X } from "lucide-react"
import { DialogService } from "./dialog-service"
import { Service } from "@/generated/prisma/client"
import { formatCurrency } from "@/utils/format-currency"
import { deleteService } from "../_actions/delete-service"
import { toast } from "sonner"

interface ServicesListProps {
    services: Service[]
}

export function ServicesList({ services }: ServicesListProps) {
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingService, setEditingService] = useState<Service | null>(null)

    async function handleDeleteService(serviceId: string) {
        const response = await deleteService({ serviceId });

        if (response.error) {
            toast.error(response.error);
            return;
        }

        toast.success(response.data);
    }

    async function handleEditService(serviceId: Service) {
        setEditingService(serviceId);
        setIsDialogOpen(true);
    }

    return (
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) {
                setEditingService(null);
            }
        }}>
            <section className="mx-auto">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-xl md:text-2xl font-bold">Serviços</CardTitle>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="w-4 h-4" />
                            </Button>
                        </DialogTrigger>

                        <DialogContent>
                            <DialogService
                                closeModal={() => {
                                    setIsDialogOpen(false);
                                    setEditingService(null);
                                }}

                                serviceId={editingService ? editingService.id : null}
                                initialValues={editingService ? {
                                    name: editingService.name,
                                    price: editingService.price.toFixed(2).replace('.', ','),
                                    hours: Math.floor(editingService.duration / 60).toString(),
                                    minutes: (editingService.duration % 60).toString(),
                                } : null} />
                        </DialogContent>
                    </CardHeader>

                    <CardContent>
                        <section className="space-y-2">
                            {services.map((service) => (
                                <article key={service.id} className="flex items-center justify-between border-b px-2 py-1">
                                    <div className="flex items-center space-x-2">
                                        <span className="font-medium">{service.name}</span>
                                        <span className="text-gray-500">- {formatCurrency(service.price)}</span>
                                    </div>

                                    <div>
                                        <Button variant="ghost" size="icon" onClick={() => handleEditService(service)}>
                                            <Pencil className="w-4 h-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleDeleteService(service.id)}>
                                            <X className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </article>
                            ))}
                        </section>
                    </CardContent>
                </Card>
            </section>
        </Dialog>
    )
}