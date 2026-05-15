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


export const useCreateGroup=()=>{
    const queryClient= useQueryClient()
    return useMutation({
mutationFn:async(payload)=>{
    return await http.post('/group/create',payload)
},
onSuccess:(response)=>{
    queryClient.invalidateQueries(['groups'])
    queryClient.invalidateQueries(['members',response.data.group._id])
}
    })
}

export const useAddMembers=()=>{
    const queryClient= useQueryClient()
    return useMutation({
mutationFn:async(payload)=>{
    return await http.post('/group/add-members',payload)
},
onSuccess:(_,payload)=>{  
    queryClient.invalidateQueries(['users'])
    queryClient.invalidateQueries(['members',payload.groupId])
    queryClient.invalidateQueries(['messages',payload.groupId])
    queryClient.invalidateQueries(['chats'])
}
    })
}

export const useGetGroups=()=>{
    return useQuery({
        queryKey:['groups'],
queryFn:async()=>{
    const response = await http.get(`/group/get-groups`)
    return response.data
}
    })
}

export const useUpdateGroup=()=>{
    const queryClient= useQueryClient()
    return useMutation({
mutationFn:async(payload)=>{
    return await http.put('/group/update',payload)
},
onSuccess:()=>{
    queryClient.invalidateQueries(['groups'])
}
    })
}

export const useDeleteMember = () => {
    const queryClient = useQueryClient();
    
    return useMutation({
      mutationFn: async (payload) => {
        return await http.delete('/group/remove-member', {
          data: payload // Axios expects payload in data property for DELETE
        });
      },
      onSuccess: (response, variables) => {
        // Invalidate group members query
        queryClient.invalidateQueries(['members', variables.groupId]);
        queryClient.invalidateQueries(['messages', variables.groupId]);
        
        // Also invalidate the group list if needed
        queryClient.invalidateQueries(['groups']);
        queryClient.invalidateQueries(['chats']);
        
        return response;
      },
      onError: (error) => {
        // Handle error or throw for component to catch
        throw new Error(error.response?.data?.message || "Failed to delete member");
      }
    });
  };


export const useGetMembers=(groupId)=>{
    return useQuery({
        queryKey:['members', groupId],
queryFn:async()=>{
    const response = await http.get(`/group/get-members/${groupId}`)
    return response.data
}
    })
}

export const useSendMessage=()=>{
    const queryClient= useQueryClient()
    return useMutation({
mutationFn:async(payload)=>{
    return await http.post('/group/send-message',payload)
},
onSuccess:(response,payload)=>{
    queryClient.setQueryData(['messages',payload.groupId], (history) =>
        appendMessageToHistory(history, response?.data?.msg)
    )
    queryClient.invalidateQueries(['messages',payload.groupId])
    queryClient.invalidateQueries(['chats'])
}
    })
}

export const useMarkGroupAsRead=()=>{
    const queryClient= useQueryClient()
    return useMutation({
        mutationFn:async(payload)=>{
    return await http.post('/group/markGroupAsRead',payload)
},
onSuccess:()=>{
    queryClient.invalidateQueries(['chats'])
}
    })
}

export const useGetMessageHistory=(groupId)=>{
    return useQuery({
        queryKey:['messages',groupId],
        enabled: Boolean(groupId),
	queryFn:async()=>{
    const response = await http.get(`/group/group-history/${groupId}`)
    return response.data.history
}
    })
}

export const useEditGroupMessage=()=>{
    const queryClient= useQueryClient()
    return useMutation({
        mutationFn:async({messageId, message})=>{
            return await http.patch(`/group/messages/${messageId}`, { message })
        },
        onSuccess:(response,payload)=>{
            queryClient.setQueryData(['messages',payload.groupId], (history) =>
                replaceMessageInHistory(history, response?.data?.message)
            )
            queryClient.invalidateQueries(['messages',payload.groupId])
            queryClient.invalidateQueries(['chats'])
        }
    })
}

export const useDeleteGroupMessage=()=>{
    const queryClient= useQueryClient()
    return useMutation({
        mutationFn:async({messageId})=>{
            return await http.delete(`/group/messages/${messageId}`)
        },
        onSuccess:(response,payload)=>{
            queryClient.setQueryData(['messages',payload.groupId], (history) =>
                replaceMessageInHistory(history, response?.data?.message)
            )
            queryClient.invalidateQueries(['messages',payload.groupId])
            queryClient.invalidateQueries(['chats'])
        }
    })
}

export const useToggleGroupMessageReaction=()=>{
    const queryClient= useQueryClient()
    return useMutation({
        mutationFn:async({messageId, emoji})=>{
            return await http.post(`/group/messages/${messageId}/reactions`, { emoji })
        },
        onSuccess:(response,payload)=>{
            queryClient.setQueryData(['messages',payload.groupId], (history) =>
                replaceMessageInHistory(history, response?.data?.message)
            )
            queryClient.invalidateQueries(['messages',payload.groupId])
            queryClient.invalidateQueries(['chats'])
        }
    })
}

export const useToggleGroupMessagePin=()=>{
    const queryClient= useQueryClient()
    return useMutation({
        mutationFn:async({messageId})=>{
            return await http.post(`/group/messages/${messageId}/pin`)
        },
        onSuccess:(response,payload)=>{
            queryClient.setQueryData(['messages',payload.groupId], (history) =>
                replaceMessageInHistory(history, response?.data?.message)
            )
            queryClient.invalidateQueries(['messages',payload.groupId])
            queryClient.invalidateQueries(['chats'])
        }
    })
}

export const useForwardGroupMessage=()=>{
    const queryClient= useQueryClient()
    return useMutation({
        mutationFn:async({messageId, privateUserIds = [], groupIds = []})=>{
            return await http.post(`/group/messages/${messageId}/forward`, { privateUserIds, groupIds })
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
