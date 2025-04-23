// Using Free Hard Limited OPEN AI API from Rapid API
// import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
// import { cookies } from 'next/headers'
// import { NextResponse } from "next/server";
// import axios from "axios"

// const apiKey = process.env.MUBERT_API_KEY;

// export async function POST(req: Request) {
//     const supabase = createRouteHandlerClient({ cookies })
//     const { data: { user } } = await supabase.auth.getUser()
//     const body = await req.json()
//     const { prompt } = body

//     const response = await axios.post(
//         // `https://mubert-api.mubert.com/v1/process`,
//         `https://api-b2b.mubert.com/v2/TTMRecordTrack`,
//         {
//             "method": "TTMRecordTrack",
//             "params":
//             {
//                 "text": prompt,
//                 "pat": apiKey,
//                 "mode": "track",
//                 "duration": "60",
//                 "bitrate": "192"
//             }
//         }
//     )

//     try {
//         if (!user?.id) {
//             return new NextResponse("Unauthorized, please login.", { status: 401 });
//          }

//         if (!apiKey) {
//             return new NextResponse("OpenAI API Key is not configured", { status: 500 });
//         }

//         if (!prompt) {
//             return new NextResponse("Messages are required.", { status: 400 });
//         }

//         return NextResponse.json(response.data);

//     } catch (error) {
//         console.error("Conversation", error);
//     }
// }

// Replicate Riffusion API
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextResponse } from "next/server";
import Replicate from "replicate";

import { increaseApiLimit, checkApiLimit } from "@/lib/api-limit";
import { checkSubscription } from "@/lib/subscription";

const replicate = new Replicate({
    auth: process.env.REPLICATE_API_TOKEN,
});

export async function POST(req: Request) {
    const supabase = createRouteHandlerClient({ cookies })
    const { data: { user } } = await supabase.auth.getUser()
    const body = await req.json()
    const { prompt } = body

    try {
        if (!user?.id) {
            return new NextResponse("Unauthorized, please login.", { status: 401 });
        }

        if (!replicate) {
            return new NextResponse("OpenAI API Key is not configured", { status: 500 });
        }

        if (!prompt) {
            return new NextResponse("Messages are required.", { status: 400 });
        }

        const freeTrial = await checkApiLimit();
        const isPremium = await checkSubscription();

        if (!freeTrial && !isPremium) {
            return new NextResponse("Free trial limit has been exceeded. Please upgrade to premium.", { status: 403 });
        }

        const response = await replicate.run(
            "ardianfe/music-gen-fn-200e:96af46316252ddea4c6614e31861876183b59dce84bad765f38424e87919dd85",
            {
                input: {
                    prompt: prompt,
                    duration: 30 // Default duration, can be customized
                    // Add other parameters like temperature, top_k etc. if needed
                }
            }
        );

        if (!isPremium) {
            await increaseApiLimit();
        }

        return NextResponse.json(response);

    } catch (error) {
        console.error("Conversation", error);
    }
}