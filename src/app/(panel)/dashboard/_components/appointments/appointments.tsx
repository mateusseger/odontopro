import { getTimesUser } from "../../_data-access/get-times-user";
import { AppointmentList } from "./appointment-list";

export async function Appointments({ userId }: { userId: string }) {

    const { times } = await getTimesUser(userId);

    return (
        <AppointmentList times={times} />
    )
}