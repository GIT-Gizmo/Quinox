"use server"

import { cookies } from 'next/headers'
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import prismadb from "./prismadb"
import { MAX_FREE_COUNTS } from "@/constants"

export const increaseApiLimit = async () => {
    const supabase = createServerComponentClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()
    const userId = user?.id

    if (!userId) {
        return;
    }

    const userApiLimit = await prismadb.userApiLimit.findUnique({
        where: {
            userId: userId
        }
    })

    if (userApiLimit) {
        await prismadb.userApiLimit.update({
            where: { userId: userId },
            data: { count: userApiLimit.count + 1 }
        })
    } else {
        await prismadb.userApiLimit.create({
            data: { userId: userId, count: 1 }
        })
    }
}

export const checkApiLimit = async () => {
    const supabase = createServerComponentClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()
    const userId = user?.id

    if (!userId) {
        return false
    }

    const userApiLimit = await prismadb.userApiLimit.findUnique({
        where: { userId: userId }
    });

    if (!userApiLimit || userApiLimit.count < MAX_FREE_COUNTS) {
        return true
    } else {
        return false
    }
}

export const getApiLimitCount = async () => {
    const supabase = createServerComponentClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()
    const userId = user?.id

    if (!userId) {
        return 0
    }

    const userApiLimit = await prismadb.userApiLimit.findUnique({
        where: { userId: userId }
    })

    if (!userApiLimit) {
        return 0
    } return userApiLimit.count;
}