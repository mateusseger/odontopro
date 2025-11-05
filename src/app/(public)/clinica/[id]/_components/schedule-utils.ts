export function isToday(date: Date): boolean {
    const now = new Date();
    return date.getFullYear() === now.getFullYear() &&
        date.getMonth() === now.getMonth() &&
        date.getDate() === now.getDate();
}

export function isSlotInThePast(slotTime: string): boolean {
    const [hours, minutes] = slotTime.split(":").map(Number);

    const now = new Date();
    const currentHours = now.getHours();
    const currentMinutes = now.getMinutes();

    if (hours < currentHours) {
        return true;
    } else if (hours === currentHours && minutes <= currentMinutes) {
        return true;
    }

    return false;
}

export function isSlotSequenceAvailable(
    startSlot: string,
    requiredSlots: number,
    allSlots: string[],
    blockedSlots: string[]
) {
    const startIndex = allSlots.indexOf(startSlot);
    if (startIndex === -1 || startIndex + requiredSlots > allSlots.length) {
        return false;
    }

    for (let i = startIndex; i < startIndex + requiredSlots; i++) {
        const slotTime = allSlots[i];
        if (blockedSlots.includes(slotTime)) {
            return false;
        }
    }

    return true;
}