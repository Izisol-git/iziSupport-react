import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import {useAuth} from "@/context/AuthContext.tsx";

interface RoleRouteProps {
    children: ReactNode;
    allowedRoles: string[];
}

export default function RoleRoute({ children, allowedRoles }: RoleRouteProps) {
    const { user } = useAuth();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // user.role allowedRoles ichida bo‘lmasa
    if (!allowedRoles.includes(user.role)) {
        return <Navigate to="/not-access" replace />;
    }

    return children;
}
