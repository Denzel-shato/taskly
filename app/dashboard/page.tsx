"use client";
import { Users, FolderKanban, Wallet, Receipt } from "lucide-react";
import DashboardLayout from "./DashBoardLayout";
import HeroSection from "./HeroSection";
import StatsCard from "./StatsCard";
import RecentClients from "./RecentClients";
import ActivityTimeline from "./ActivityTimeLine";
import TaskCard from "./TaskCard";
import CalendarCard from "./CalenderCard";
import RevenueCard from "./RevenueCard";
import TeamCard from "./TeamCard";
import DocumentsCard from "./DocumentsCard";
import MessagesCard from "./MessagesCard";
import PaymentsCard from "./PaymentsCard";
import {
  currentUser,
  statCards,
  clients,
  activity,
  tasks,
  team,
  documents,
  messages,
  payments,
  revenueData,
} from "../lib/dashboard/mock-data";
import { hasPermission } from "../lib/dashboard/rbac";
import { useEffect, useState } from "react";
import { onAuthStateChanged , User as firebaseUser} from "firebase/auth";
import { auth, db } from "../lib/firebase/client";
import { doc, getDoc } from "firebase/firestore";

const statIcons = [Users, FolderKanban, Wallet, Receipt];

export default function DashboardPage() {
  
  type Profile ={
    uid: string;
    email: string;
    fullName: string;
    accountType: "agency" | "client";
    companyName?: string;
    teamSize?: string;
  }

const[user, setUser] = useState<firebaseUser | null>(null);
const[profile, setProfile] = useState<Profile | null>(null);


  useEffect(()=>{
   const unsubscribe = onAuthStateChanged(auth, (user) => {
     setUser(user) ; 
     console.log(user)
    })
    return ()=> unsubscribe();
  },[])

  useEffect(() => {
    if (!user) return ;
 const fetchProfile = async () => {
    await getDoc(doc(db, "users", user.uid)).then((docSnap) => {
      if (docSnap.exists()) {
        setProfile(docSnap.data() as Profile) ;
        console.log("Document data:", docSnap.data());
      } else {
        console.log("No such document!");
      }
    });
  };
  fetchProfile();
    
  },[user])
  
  return (
    <DashboardLayout pageTitle="Dashboard" breadcrumb={["Home", "Dashboard"]}>
      <HeroSection firstName={currentUser.firstName} />

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, i) => (
          <StatsCard key={stat.id} data={stat} icon={statIcons[i]} index={i} />
        ))}
      </div>

      {/* Main grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: larger column */}
        <div className="space-y-6 lg:col-span-2">
          <RecentClients clients={clients} />
          <ActivityTimeline items={activity} />
        </div>

        {/* Right: smaller column */}
        <div className="space-y-6">
          <TaskCard tasks={tasks} />
          <CalendarCard />
          <RevenueCard data={revenueData} />
          <TeamCard members={team} />
        </div>
      </div>

      {/* Bottom section */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <DocumentsCard documents={documents} />
        <MessagesCard messages={messages} />
       { profile && hasPermission(profile?.accountType, "view_revenue") && <PaymentsCard payments={payments} /> }
      </div>
    </DashboardLayout>
  );
}
