import { useAuth } from "@/app/supabase/provider"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

export const UserAvatar = () => {
    const { user } = useAuth();

    return (
        <Avatar className="h-8 w-8">
            <AvatarImage src={user?.user_metadata?.avatar_url} />
            <AvatarFallback>
                {user?.email?.charAt(0)}
            </AvatarFallback>
        </Avatar>
    )
}

export const AIAvatar = () => {
    return (
        <Avatar className="h-8 w-8">
            <AvatarImage src="/assets/logo.webp" className="p-1" />
        </Avatar>
    )
}