"use client";

import React, { useState, useEffect } from "react";
import { User } from "firebase/auth";
import { onAuthStatusChange, logoutSecretRoom } from "@/lib/firebase/auth";
import { LogIn, LogOut, ShieldCheck, Sparkles } from "lucide-react";
import SecretRoomLoginModal from "@/components/secret-room/SecretRoomLoginModal";
import { AuthorizedRole } from "@/config/secretRoomAuth";

export default function UserStatusPill() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeRole, setActiveRole] = useState<AuthorizedRole | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    // Check saved participant role from localStorage
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("subhana_room_participant") as AuthorizedRole | null;
      if (saved === "Tanvir" || saved === "Subhana") {
        setActiveRole(saved);
      }
    }

    const unsub = onAuthStatusChange((user) => {
      setCurrentUser(user);
      if (user) {
        if (user.displayName === "Tanvir" || user.email?.includes("tanvir")) {
          setActiveRole("Tanvir");
        } else if (user.displayName === "Subhana" || user.email?.includes("subhana")) {
          setActiveRole("Subhana");
        }
      }
    });
    return () => unsub();
  }, []);

  const handleSignOut = async () => {
    await logoutSecretRoom();
    if (typeof window !== "undefined") {
      localStorage.removeItem("subhana_room_participant");
      localStorage.removeItem("subhana_room_auth_uid");
      localStorage.removeItem("subhana_username");
      window.location.reload();
    }
  };

  const username = activeRole === "Tanvir" ? "tanvir2009" : activeRole === "Subhana" ? "subhana2009" : null;

  return (
    <>
      <div className="flex shrink-0 items-center gap-2">
        {currentUser || activeRole ? (
          <div
            className={`flex h-8 sm:h-9 shrink-0 items-center gap-1 sm:gap-1.5 whitespace-nowrap border px-2 sm:px-3 rounded-full text-xs shadow-md transition-all ${
              activeRole === "Tanvir"
                ? "border-[#39DDE0]/40 bg-[#0B0410]/90 text-[#39DDE0] shadow-[0_0_12px_rgba(57,221,224,0.15)]"
                : activeRole === "Subhana"
                ? "border-[#FF65A6]/40 bg-[#0B0410]/90 text-[#FF65A6] shadow-[0_0_12px_rgba(255,101,166,0.15)]"
                : "border-[#E8C77D]/30 bg-[#0B0410]/90 text-[#E8C77D]"
            }`}
          >
            <span className="text-sm shrink-0">
              {activeRole === "Tanvir" ? "🤴" : activeRole === "Subhana" ? "👸" : "❤️"}
            </span>
            <span className="hidden sm:inline font-serif font-bold text-[#F4EDE1] truncate max-w-[100px] sm:max-w-[120px]">
              {activeRole || currentUser?.displayName || currentUser?.email?.split("@")[0]}
            </span>
            {username && (
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded border hidden 2xl:inline ${
                  activeRole === "Tanvir"
                    ? "bg-[#39DDE0]/15 text-[#39DDE0] border-[#39DDE0]/30"
                    : "bg-[#FF65A6]/15 text-[#FF65A6] border-[#FF65A6]/30"
                }`}
              >
                {username}
              </span>
            )}
            <button
              onClick={handleSignOut}
              className="text-white/40 hover:text-rose-400 ml-0.5 p-0.5 shrink-0 transition-colors cursor-pointer"
              title="Sign Out"
            >
              <LogOut className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap border border-[#E8C77D]/30 bg-[#0B0410]/90 hover:border-[#E8C77D]/60 hover:bg-[#1A0B2E]/50 px-3 text-[11px] font-serif tracking-wider uppercase text-[#E8C77D] transition-all rounded-full shadow-sm cursor-pointer active:scale-95"
            title="Login as Tanvir or Subhana"
          >
            <LogIn className="h-3 w-3 shrink-0 text-[#E8C77D]" />
            <span>Sign In</span>
          </button>
        )}
      </div>

      <SecretRoomLoginModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={(_user, role) => {
          setIsModalOpen(false);
          setActiveRole(role);
          if (typeof window !== "undefined") {
            window.location.reload();
          }
        }}
      />
    </>
  );
}

