import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import http from "@/api/http"

const replaceMessageInHistory = (history, message) => {
    if (!Array.isArray(history) || !message?._id) return history
    return history.map((item) => String(item?._id) === String(message._id) ? message : item)
}

const appendMessageToHistory = (history, message) => {
    if (!Array.isArray(history) || !message?._id) return history
    if (history.some((item) => String(item?._id) === String(message._id))) {
        return replaceMessageInHistory(history, message)
    }
    return [...history, message]
}


export const useSendMessage=()=>{
    const queryClient= useQueryClient()
    return useMutation({
mutationFn:async(payload)=>{
try {
   return await http.post('/message/sendMessage',payload)
} catch (error) {
    throw Error(error)
}
},
onSuccess:(response,payload)=>{
    queryClient.setQueryData(['messages',payload.to], (history) =>
        appendMessageToHistory(history, response?.data?.msg)
    )
    queryClient.invalidateQueries(['chats'])
    queryClient.invalidateQueries(['messages',payload.to])
}
    })
}
export const useMarkAsRead=()=>{
    const queryClient= useQueryClient()
    return useMutation({
mutationFn:async(payload)=>{
    return await http.post('/message/markAsRead',payload)
},
onSuccess:(_,payload)=>{
    queryClient.invalidateQueries(['chats'])
    queryClient.invalidateQueries(['messages',payload.from])
}
    })
}
export const useGetChats=()=>{
    return useQuery({
        queryKey:['chats'],
queryFn:async()=>{
try {
   const response = await http.get('/message/user-chats')
   return response.data.chats
} catch (error) {
    throw Error(error)
}
}
    })
}

export const useGetMessageHistory=(userId)=>{
    return useQuery({
        queryKey:['messages',userId],
        enabled: Boolean(userId),
	queryFn:async()=>{
try {
   const response = await http.get(`/message/get-history/${userId}`)
   return response.data.history
} catch (error) {
    throw Error(error)
}
}
    })
}

export const useEditMessage=()=>{
    const queryClient= useQueryClient()
    return useMutation({
        mutationFn:async({messageId, message})=>{
            return await http.patch(`/message/${messageId}`, { message })
        },
        onSuccess:(response,payload)=>{
            queryClient.setQueryData(['messages',payload.chatId], (history) =>
                replaceMessageInHistory(history, response?.data?.message)
            )
            queryClient.invalidateQueries(['messages',payload.chatId])
            queryClient.invalidateQueries(['chats'])
        }
    })
}

export const useDeleteMessage=()=>{
    const queryClient= useQueryClient()
    return useMutation({
        mutationFn:async({messageId})=>{
            return await http.delete(`/message/${messageId}`)
        },
        onSuccess:(response,payload)=>{
            queryClient.setQueryData(['messages',payload.chatId], (history) =>
                replaceMessageInHistory(history, response?.data?.message)
            )
            queryClient.invalidateQueries(['messages',payload.chatId])
            queryClient.invalidateQueries(['chats'])
        }
    })
}

export const useToggleMessageReaction=()=>{
    const queryClient= useQueryClient()
    return useMutation({
        mutationFn:async({messageId, emoji})=>{
            return await http.post(`/message/${messageId}/reactions`, { emoji })
        },
        onSuccess:(response,payload)=>{
            queryClient.setQueryData(['messages',payload.chatId], (history) =>
                replaceMessageInHistory(history, response?.data?.message)
            )
            queryClient.invalidateQueries(['messages',payload.chatId])
            queryClient.invalidateQueries(['chats'])
        }
    })
}

export const useToggleMessagePin=()=>{
    const queryClient= useQueryClient()
    return useMutation({
        mutationFn:async({messageId})=>{
            return await http.post(`/message/${messageId}/pin`)
        },
        onSuccess:(response,payload)=>{
            queryClient.setQueryData(['messages',payload.chatId], (history) =>
                replaceMessageInHistory(history, response?.data?.message)
            )
            queryClient.invalidateQueries(['messages',payload.chatId])
            queryClient.invalidateQueries(['chats'])
        }
    })
}

export const useForwardMessage=()=>{
    const queryClient= useQueryClient()
    return useMutation({
        mutationFn:async({messageId, privateUserIds = [], groupIds = []})=>{
            return await http.post(`/message/${messageId}/forward`, { privateUserIds, groupIds })
        },
        onSuccess:(response,payload)=>{
            const privateMessages = response?.data?.privateMessages || []
            const groupMessages = response?.data?.groupMessages || []

            payload.privateUserIds?.forEach((userId, index) => {
                queryClient.setQueryData(['messages', userId], (history) =>
                    appendMessageToHistory(history, privateMessages[index])
                )
            })
            payload.groupIds?.forEach((groupId, index) => {
                queryClient.setQueryData(['messages', groupId], (history) =>
                    appendMessageToHistory(history, groupMessages[index])
                )
            })
            queryClient.invalidateQueries(['chats'])
        }
    })
}
