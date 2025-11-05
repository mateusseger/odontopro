import { Button } from "@/components/ui/button";
import { TimeSlot } from "./schedule-content";
import { cn } from "@/lib/utils"
import { isSlotInThePast, isSlotSequenceAvailable, isToday } from "./schedule-utils";

interface ScheduleTimeListProps {
    selectedDate: Date;
    selectedTime: string;
    requiredSlots: number;
    blockedTimeSlots: string[];
    availableTimeSlots: TimeSlot[];
    userTimes: string[];
    onSelectTime: (time: string) => void;
}

export function ScheduleTimeList({
    selectedDate,
    selectedTime,
    requiredSlots,
    blockedTimeSlots,
    availableTimeSlots,
    userTimes,
    onSelectTime }: ScheduleTimeListProps) {

    const dateIsToday = isToday(selectedDate);

    return (
        <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
            {availableTimeSlots.map((slot) => {
                const sequenceIsOk = isSlotSequenceAvailable(slot.time, requiredSlots, userTimes, blockedTimeSlots);

                const slotIsPast = dateIsToday && isSlotInThePast(slot.time);

                const slotEnabled = slot.available && sequenceIsOk && !slotIsPast;

                return (
                    <Button
                        onClick={() => slotEnabled && onSelectTime(slot.time)}
                        type="button"
                        variant="outline"
                        key={slot.time}
                        className={cn("h-10 select-none",
                            selectedTime === slot.time && "border-2 border-emerald-500 text-primary",
                            !slotEnabled && "opacity-50 cursor-not-allowed"
                        )}
                        disabled={!slotEnabled}
                    >{slot.time}</Button>
                )
            })}
        </div>
    );
}