import { useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

export function useWebSocket(topic: string | null, onMessage: (data: unknown) => void) {
    const clientRef = useRef<Client | null>(null);

    useEffect(() => {
        if (!topic) return;

        const client = new Client({
            webSocketFactory: () => new SockJS(`${import.meta.env.VITE_API_URL.replace('/api', '')}/ws`),
            reconnectDelay: 5000,
            onConnect: () => {
                client.subscribe(topic, (message) => {
                    try {
                        const data = JSON.parse(message.body);
                        onMessage(data);
                    } catch {
                        // ignorar mensajes que no sean JSON
                    }
                });
            },
        });

        client.activate();
        clientRef.current = client;

        return () => {
            client.deactivate();
        };
    }, [topic, onMessage]);
}