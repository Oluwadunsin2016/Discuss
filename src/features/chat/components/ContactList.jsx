import { Search, Settings, UserRoundSearch } from "lucide-react";
import React, { useMemo, useState } from "react";
import { useGetAllUsers } from "@/api/authMutation";
import { useAuth } from "@/context/AuthContext";
import { LoadingState } from "@/components/feedback/AppLoader";

const ContactList = ({showChat, onlineUsers }) => {
  const [currentSelected, setCurrentSelected] = useState(undefined);
  const {data:users, isFetching:isLoading} = useGetAllUsers()
  const [searchTerm, setSearchTerm] = useState('');
  const {handleCurrentChat,handleGroupMode}= useAuth()
  

const changeCurrentChat=(contact,id)=>{
setCurrentSelected(id)
handleCurrentChat(contact)
handleGroupMode(false)
showChat?.()
}

const contacts= useMemo(() => {
  return users?.data?.filter(contact =>
    contact?.userName?.toLowerCase().includes(searchTerm?.toLowerCase()) ||
    contact?.email?.toLowerCase().includes(searchTerm?.toLowerCase()) ||
    contact?.firstName?.toLowerCase().includes(searchTerm?.toLowerCase()) ||
    contact?.lastName?.toLowerCase().includes(searchTerm?.toLowerCase()) 
  );
},[users,searchTerm]);



  return (
    <div className="h-full">
      <div className="p-4 md:p-5 border-b chat-header">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-50 tracking-tight">Contacts</h1>
            <p className="text-xs text-slate-400 mt-0.5">Find people and start a direct chat</p>
          </div>
          <button className="icon-button h-10 w-10" aria-label="Open contact settings">
            <Settings className="w-5 h-5" />
          </button>
        </div>
        
        {/* Search */}
        <div className="!relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search contacts"
            className="w-full chat-control rounded-lg py-2.5 !pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400/70 transition-all"
          />
        </div>
      </div>
        {isLoading? <LoadingState title="Loading contacts" description="Finding people you can message." minHeight="min-h-64" />
       :
       <div className="space-y-2 overflow-y-auto h-[calc(100vh-9.5rem)] px-3 md:px-4 py-4">
         {contacts?.length == 0 ? (
            <div className="text-center px-6 py-14 text-slate-300">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-cyan-400/10 text-cyan-200">
                <UserRoundSearch size={22} />
              </div>
              <h5 className="font-semibold text-slate-100">No contacts found</h5>
              <p className="mt-1 text-sm text-slate-400">Try another name, username, or email.</p>
            </div>
          ) : (
       contacts?.map((contact) => {
         return (
           <button
             type="button"
             className={`w-full cursor-pointer flex items-center gap-3 p-3 rounded-lg text-left border
               transition-all duration-200 ease-in-out
               ${currentSelected === contact._id ? "bg-cyan-400/10 border-cyan-300/30" : "bg-slate-900/40 border-transparent hover:bg-slate-700/30 hover:border-slate-500/20"}`}
             key={contact._id}
             onClick={() => changeCurrentChat(contact, contact._id)}
           >
             <div className="w-12 h-12 rounded-full relative flex-shrink-0">
               <img
                 src={contact.profileImage}
                 alt="picture"
                 className="w-full h-full object-cover rounded-full object-top ring-1 ring-white/10"
               />
               <div className={`${onlineUsers?.includes(contact._id) ? 'bg-emerald-400' : 'bg-slate-500'} status-dot absolute bottom-0 right-0`} />
             </div>
             <div className="username text-slate-100 min-w-0">
               <h4 className="font-semibold truncate">{contact.userName}</h4>
               <p className="text-sm text-slate-400 truncate">{contact.firstName} {contact.lastName}</p>
             </div>
           </button>
         );
       })
      )}
     </div>
}
    </div>
  );
};

export default ContactList;
