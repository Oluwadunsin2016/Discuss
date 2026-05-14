
import React, { useMemo, useState } from "react";
import { Plus, Search, Settings, UsersRound } from "lucide-react";
import GroupCreateModal from "@/features/groups/components/GroupCreateModal";
import { useGetGroups } from "@/api/groupMutation";
import { Button } from "@heroui/react";
import { useAuth } from "@/context/AuthContext";
import { LoadingState } from "@/components/feedback/AppLoader";

const GroupList = ({ showChat }) => {
  const [currentSelected, setCurrentSelected] = useState(undefined);
  const [searchTerm, setSearchTerm] = useState('');
  // const [groups, setGroups] = useState([]);
  // const [isLoading, setIsLoading] = useState(false);
  const {data, isLoading} = useGetGroups()
  const {handleGroupMode,handleCurrentChat} = useAuth()

   const [isOpen, setIsOpen] = useState(false);

   const groups = useMemo(()=>{
return data?.groups?.filter(group =>
    group?.name?.toLowerCase().includes(searchTerm?.toLowerCase())
  );
   },[data, searchTerm])
  


  const changeCurrentChat = (group, id) => {
    setCurrentSelected(id);
    handleCurrentChat(group)
  handleGroupMode(true);
    showChat?.();
  };
  

  // const showCreateGroup = () => {
  //   document.querySelector(".first").classList.add("d-none");
  //   document.querySelector(".second").classList.remove("d-none");
  //   document.querySelector(".second").classList.add("d-flex");
  //   inputRef.current.focus();
  // };

  // useEffect(() => {
  //   getGroups();
  // }, []);

  // const getGroups = () => {
  //   setIsLoading(false);
  //   axios
  //     .post(getGroupsRoute, {
  //       member: currentUser._id,
  //     })
  //     .then((res) => {
  //       const data = res.data;
  //       const groupsIds = data.whereIAmAMember.map((member) => member.group);
  //       const groupsIBelong = data.Groups.filter((group) =>
  //         groupsIds.includes(group._id)
  //       );
  //       setGroups(groupsIBelong);
  //       setIsLoading(false);
  //     });
  // };
  // const save = async () => {
  //   if (inputRef.current.value != "") {
  //     const { data } = axios.post(createGroupRoute, {
  //       name: inputRef.current.value,
  //       admin: currentUser._id,
  //     });
  //     if (data.success) {
  //       document.querySelector(".first").classList.remove("d-none");
  //       document.querySelector(".second").classList.remove("d-flex");
  //       document.querySelector(".second").classList.add("d-none");
  //       const firstMember = {
  //         member: currentUser._id,
  //         group: data.data._id,
  //       };
  //       const response = await axios.post(addMemberRoute, firstMember);
  //       getGroups();
  //       inputRef.current.value = "";
  //       console.log(response);
  //     }
  //   }
  // };

  // const cancel = () => {
  //   document.querySelector(".first").classList.remove("d-none");
  //   document.querySelector(".second").classList.remove("d-flex");
  //   document.querySelector(".second").classList.add("d-none");
  // };

  return (
    <div className="h-full">
         <div className="p-4 md:p-5 border-b chat-header">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-xl font-semibold text-slate-50 tracking-tight">Groups</h1>
            <p className="text-xs text-slate-400 mt-0.5">Team rooms and shared conversations</p>
          </div>
          <button className="icon-button h-10 w-10" aria-label="Open group settings">
            <Settings className="w-5 h-5" />
          </button>
        </div>
        
        {/* Search */}
        <div className="!relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search groups"
            value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full chat-control rounded-lg py-2.5 !pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-400/70 transition-all"
          />
        </div>
      </div>
      <div className="p-4">
        <Button  onPress={() => setIsOpen(true)} startContent={<Plus size={18} />} className="bg-cyan-400 w-full text-slate-950 shadow-lg px-2 hover:bg-cyan-300 font-semibold cursor-pointer text-sm rounded-lg transition-all duration-300">Create Group</Button>
      </div>
      {isLoading ? (
        <LoadingState title="Loading groups" description="Gathering your shared rooms." minHeight="min-h-64" />
      ) : (
        <div className="">
          {groups?.length == 0 ? (
            <div className="text-center px-6 py-14 text-slate-300">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-cyan-400/10 text-cyan-200">
                <UsersRound size={22} />
              </div>
              <h5 className="font-semibold text-slate-100">No groups found</h5>
              <p className="mt-1 text-sm text-slate-400">Create a room for your next conversation.</p>
            </div>
          ) : (
            <div className="space-y-2 overflow-y-auto h-[calc(100vh-14rem)] px-3 md:px-4 py-2">
        {      groups.map((group) => {
                return (               
                  <button
                  type="button"
                  className={`w-full cursor-pointer flex items-center gap-3 p-3 rounded-lg text-left border
                    transition-all duration-200 ease-in-out
                    ${currentSelected === group._id ? "bg-cyan-400/10 border-cyan-300/30" : "bg-slate-900/40 border-transparent hover:bg-slate-700/30 hover:border-slate-500/20"}`}
                  key={group._id}
                  onClick={() => changeCurrentChat(group, group._id)}
                  >
                  <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                    <img
                      src={group.profileImage}
                      alt="picture"
                      className="w-full h-full object-cover object-top ring-1 ring-white/10"
                    />
                  </div>
                  <div className="username text-slate-100 min-w-0">
                    <h4 className="font-semibold truncate">{group.name}</h4>
                    <p className="text-sm text-slate-400 truncate">Group conversation</p>
                  </div>
                  </button>
                );
              })}

            </div>
          )}
        </div>
      )}
         <GroupCreateModal 
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
      />
    </div>
  );
};

export default GroupList;
