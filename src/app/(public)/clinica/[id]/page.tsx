import { redirect } from "next/navigation";
import { getInfoSchedule } from "./_data-access/get-info-schedule";
import { ScheduleContent } from "./_components/schedule-content";


export default async function SchedulePage({ params }: { params: Promise<{ id: string }> }) {
    const { id: userId } = await params;
    const user = await getInfoSchedule({ userId });

    if (!user) {
        redirect("/")
    }

    return (
        <ScheduleContent user={user} />
    );
}