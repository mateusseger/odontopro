import { Button } from "@/components/ui/button";
import getSession from "@/lib/getSession";
import { Calendar } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ButtonCopyLink } from "./_components/button-copy-link";
import { Reminders } from "./_components/reminders/reminders";
import { Appointments } from "./_components/appointments/appointments";
import { Suspense } from "react";
import { WelcomeHeader } from "./_components/welcome-header";

export default async function Dashboard() {
    const session = await getSession();

    if (!session) {
        redirect("/");
    }

    return (
        <main>
            <div className="flex flex-col md:flex-row md:justify-between items-center">
                <WelcomeHeader userName={session.user?.name} />
                <div className="space-x-2">
                    <Link href={`/clinica/${session.user?.id}`} target="_blank">
                        <Button className="bg-emerald-500 hover:bg-emerald-400 flex-1 mt-4 md:mt-0 md:flex-0">
                            <Calendar className="w-5 h-5" />
                            <span>Novo agendamento</span>
                        </Button>
                    </Link>

                    <ButtonCopyLink userId={session.user?.id!} />
                </div>
            </div>

            <Suspense fallback={<div>Carregando dashboard...</div>}>
                <section className="grid grid-cols-1 gap-4 lg:grid-cols-2 mt-6">
                    <Appointments userId={session.user?.id!} />
                    <Reminders userId={session.user?.id!} />
                </section>
            </Suspense>

            {/* <footer className="w-full h-12 bg-amber-300"></footer> */}
        </main>
    )
}