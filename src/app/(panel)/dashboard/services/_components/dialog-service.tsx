"use client"

import { DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DialogServiceFormData, useDialogServiceForm } from "./dialog-service-form"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { createService } from "../_actions/create-service"
import { toast } from "sonner"
import { useState } from "react"
import { updateService } from "../_actions/update-service"

interface DialogServiceProps {
    closeModal: () => void
    serviceId: string | null
    initialValues: {
        name: string
        price: string
        hours: string
        minutes: string
    } | null
}

export function DialogService({ closeModal, serviceId, initialValues }: DialogServiceProps) {

    const form = useDialogServiceForm({ initialValues })
    const [isLoading, setIsLoading] = useState(false);

    async function onSubmit(values: DialogServiceFormData) {
        setIsLoading(true);
        const numericPrice = parseFloat(values.price.replace(/\./g, '').replace(',', '.'));

        const hours = parseInt(values.hours) || 0;
        const minutes = parseInt(values.minutes) || 0;
        const totalDurationInMinutes = (hours * 60) + minutes;

        if (serviceId) {
            await editServiceById({
                serviceId,
                name: values.name,
                price: numericPrice,
                duration: totalDurationInMinutes
            });
            return;
        }

        const response = await createService({
            name: values.name,
            price: numericPrice,
            duration: totalDurationInMinutes
        })

        setIsLoading(false);

        if (response.error) {
            toast.error(response.error);
            return;
        }

        toast.success("Serviço cadastrado com sucesso!");
        handleCloseModal();
    }

    async function editServiceById({
        serviceId,
        name,
        price,
        duration
    }: {
        serviceId: string;
        name: string;
        price: number;
        duration: number;
    }) {
        const response = await updateService({
            serviceId,
            name,
            price,
            duration

        })

        setIsLoading(false);

        if (response.error) {
            toast.error(response.error);
            return;
        }

        toast.success(response.data);
        handleCloseModal();
    }

    function handleCloseModal() {
        form.reset();
        closeModal();
    }

    function changeCurrency(event: React.ChangeEvent<HTMLInputElement>) {
        let { value } = event.target;

        value = value.replace(/\D/g, "");

        if (value) {
            value = (parseInt(value) / 100).toFixed(2);
            value = value.replace(".", ",");
            value = value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        }

        event.target.value = value;
        form.setValue("price", value);
    }


    return (
        <>
            <DialogHeader>
                <DialogTitle>Novo serviço</DialogTitle>
                <DialogDescription>
                    Adicione um novo serviço
                </DialogDescription>
            </DialogHeader>

            <Form {...form}>
                <form className="space-y-2" onSubmit={form.handleSubmit(onSubmit)}>

                    <div className="flex flex-col">

                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem className="my-2">
                                    <FormLabel className="font-semibold">Nome do serviço</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Digite o nome do serviço..." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="price"
                            render={({ field }) => (
                                <FormItem className="my-2">
                                    <FormLabel className="font-semibold">Preço do serviço</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ex: 120,00" {...field} onChange={changeCurrency} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                    </div>

                    <p className="font-semibold">Tempo de duração do serviço</p>

                    <div className="grid grid-cols-2 gap3">
                        <FormField
                            control={form.control}
                            name="hours"
                            render={({ field }) => (
                                <FormItem className="my-2">
                                    <FormLabel className="font-semibold">Horas:</FormLabel>
                                    <FormControl>
                                        <Input placeholder="1" min="0" type="number" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="minutes"
                            render={({ field }) => (
                                <FormItem className="my-2">
                                    <FormLabel className="font-semibold">Minutos:</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Ex: 30" min="0" type="number" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                    </div>

                    <Button
                        type="submit"
                        className="w-full font-semibold text-white mt-4"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Carregando...' : `${serviceId ? 'Atualizar serviço' : 'Cadastrar serviço'}`}
                    </Button>

                </form>
            </Form>
        </>
    )
}