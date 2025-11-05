'use client';

import { useEffect, useState } from 'react';

interface WelcomeHeaderProps {
    userName?: string | null;
}

export function WelcomeHeader({ userName }: WelcomeHeaderProps) {
    const [currentDateTime, setCurrentDateTime] = useState(new Date());

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentDateTime(new Date());
        }, 60000); // Atualiza a cada 60 segundos (1 minuto)

        return () => clearInterval(interval);
    }, []);

    const formatDate = (date: Date) => {
        return date.toLocaleDateString('pt-BR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getGreeting = () => {
        const hour = currentDateTime.getHours();
        let greeting = '';

        if (hour < 12) {
            greeting = 'Bom dia';
        } else if (hour < 18) {
            greeting = 'Boa tarde';
        } else {
            greeting = 'Boa noite';
        }

        return `${greeting}${userName ? `, ${userName}` : ''}! 👋`;
    };

    const capitalizeFirst = (str: string) => {
        return str.charAt(0).toUpperCase() + str.slice(1);
    };

    return (
        <div className="space-y-1">
            <h1 className="text-2xl font-bold">{getGreeting()}</h1>
            <p className="text-sm text-muted-foreground">
                {capitalizeFirst(formatDate(currentDateTime))} • <span className="font-mono">{formatTime(currentDateTime)}</span>
            </p>
        </div>
    );
}
