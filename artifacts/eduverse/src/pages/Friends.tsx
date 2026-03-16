import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useGetFriends, useGetFriendRequests, useSendFriendRequest, useAcceptFriendRequest } from "@workspace/api-client-react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { Users, UserPlus, Check, X, Search, UserCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export function Friends() {
  const { data: friends, isLoading: loadingFriends } = useGetFriends();
  const { data: requests, isLoading: loadingRequests, refetch: refetchRequests } = useGetFriendRequests();
  
  const { mutate: addFriend, isPending: isAdding } = useSendFriendRequest({
    onSuccess: () => {
      setSearch("");
      alert("Request sent!");
    }
  });

  const { mutate: acceptRequest, isPending: isAccepting } = useAcceptFriendRequest({
    onSuccess: () => {
      refetchRequests();
    }
  });

  const [search, setSearch] = useState("");

  if (loadingFriends || loadingRequests) return <AppLayout><LoadingSpinner /></AppLayout>;

  const pendingRequests = requests?.filter(r => r.status === "pending") || [];

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div className="flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
          <div>
            <h1 className="text-4xl font-black flex items-center gap-3 mb-2">
              <Users className="w-10 h-10 text-pink-500" /> Friends
            </h1>
            <p className="text-muted-foreground font-bold">Learn together, earn together!</p>
          </div>
          
          <div className="gamified-card bg-card p-2 pr-2 pl-4 rounded-full flex items-center w-full md:w-auto flex-1 md:max-w-sm">
            <Search className="w-5 h-5 text-muted-foreground mr-2" />
            <input 
              type="text" 
              placeholder="Search username to add..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent border-none outline-none font-bold w-full"
            />
            <button 
              onClick={() => { if(search) addFriend({ data: { toUsername: search } }) }}
              disabled={!search || isAdding}
              className="w-10 h-10 bg-primary text-white rounded-full flex items-center justify-center ml-2 gamified-button disabled:opacity-50 shrink-0"
            >
              <UserPlus className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Requests Section */}
        {pendingRequests.length > 0 && (
          <section className="gamified-card bg-card p-6 border-l-4 border-l-orange-400">
            <h3 className="font-black text-xl mb-4">Friend Requests</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingRequests.map(req => (
                <div key={req.id} className="flex items-center justify-between p-4 bg-muted rounded-xl">
                  <div className="flex items-center gap-3">
                    <img src={req.fromUser?.avatar || `${import.meta.env.BASE_URL}images/avatar-default.png`} alt="" className="w-12 h-12 rounded-xl object-cover bg-background" />
                    <div>
                      <div className="font-bold">{req.fromUser?.displayName}</div>
                      <div className="text-xs text-muted-foreground font-bold">@{req.fromUser?.username} • Lvl {req.fromUser?.level}</div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => acceptRequest({ requestId: req.id })}
                      disabled={isAccepting}
                      className="w-10 h-10 bg-success text-white rounded-xl flex items-center justify-center gamified-button hover:bg-success/90 shadow-sm"
                    >
                      <Check className="w-5 h-5" />
                    </button>
                    <button className="w-10 h-10 bg-destructive/10 text-destructive rounded-xl flex items-center justify-center gamified-button hover:bg-destructive hover:text-white transition-colors">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Friends List */}
        <section>
          <h3 className="font-black text-2xl mb-6">My Study Buddies ({friends?.length || 0})</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {friends?.map(friend => (
              <div key={friend.id} className="gamified-card bg-card p-6 text-center hover:border-pink-500 transition-colors cursor-pointer group">
                <div className="relative inline-block mb-4">
                  <img src={friend.avatar || `${import.meta.env.BASE_URL}images/avatar-default.png`} alt="" className="w-24 h-24 rounded-full border-4 border-muted group-hover:border-pink-500 transition-colors object-cover bg-background mx-auto" />
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-background rounded-full flex items-center justify-center border-2 border-border shadow-sm">
                    <span className="font-black text-sm text-primary">{friend.level}</span>
                  </div>
                </div>
                <h4 className="font-black text-lg truncate">{friend.displayName}</h4>
                <p className="text-muted-foreground text-sm font-bold mb-4">@{friend.username}</p>
                
                <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t-2 border-border border-dashed">
                  <div className="bg-muted p-2 rounded-lg">
                    <div className="text-[10px] uppercase font-black text-muted-foreground">XP</div>
                    <div className="font-bold text-sm text-foreground">{friend.xp}</div>
                  </div>
                  <div className="bg-muted p-2 rounded-lg">
                    <div className="text-[10px] uppercase font-black text-muted-foreground">Streak</div>
                    <div className="font-bold text-sm text-orange-500 flex items-center justify-center gap-1">
                      <Flame className="w-3 h-3 fill-current" /> {friend.streakDays}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {friends?.length === 0 && (
              <div className="col-span-full py-12 text-center bg-muted/50 rounded-2xl border-2 border-dashed border-border">
                <UserCircle className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">No friends yet</h3>
                <p className="text-muted-foreground font-bold">Search for a username above to add friends!</p>
              </div>
            )}
          </div>
        </section>

      </div>
    </AppLayout>
  );
}
