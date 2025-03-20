import { useAuth } from '@/hooks/useAuth';
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

export const UserAvatar = () => {
    const { user } = useAuth();

    const userInitial = user?.email?.charAt(0).toUpperCase() || "U";

    return (
        <Avatar className="h-8 w-8">
            <AvatarImage src={user?.user_metadata?.avatar_url} />
            <AvatarFallback>
                {userInitial}
            </AvatarFallback>
        </Avatar>
    )
}

export const AIAvatar = () => {
    return (
        <Avatar className="h-8 w-8">
            <AvatarImage src="/assets/logo.png" className="p-1" />
        </Avatar>
    )
}