import { useEffect } from "react";
import { echo } from "@/lib/echo";

interface User {
    id: number;
    department_id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    role: string;
    telegram: string;
    phone: string;
    created_at: string;
    updated_at: string;
}
export function usePrivateChannel(token: string | null, user: User | null, channelName: string | null, event: string, callback: (data: any) => void) {

    useEffect(() => {
        if (!channelName || !token || !user) return;

        echo.private(channelName)
            .listen(event, callback)
            .error((err: any) => console.error("Echo error:", err));

        return () => {
            echo.leave(channelName);
        };
    }, [channelName]);
}
