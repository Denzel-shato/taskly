import type {
    Client,
    ActivityItem,
    Task,
    TeamMember,
    DocumentItem,
    MessageItem,
    PaymentItem,
    StatCardData,
    RevenuePoint,} from "@/app/dashboard/types/dashboard";
  
  export const currentUser = {
    name: "John Davenport",
    firstName: "John",
    email: "john@taskly.io",
    initials: "JD",
    role: "Founder & CEO",
  };
  
  export const clients: Client[] = [
    {
      id: "c1",
      name: "Amelia Hartman",
      initials: "AH",
      email: "amelia@northbridge.co",
      company: "Northbridge Capital",
      status: "active",
      dateJoined: "Mar 14, 2026",
    },
    {
      id: "c2",
      name: "Daniel Kessler",
      initials: "DK",
      email: "daniel@kesslerstudio.com",
      company: "Kessler Studio",
      status: "pending",
      dateJoined: "Apr 02, 2026",
    },
    {
      id: "c3",
      name: "Priya Anand",
      initials: "PA",
      email: "priya@orbitalgoods.com",
      company: "Orbital Goods",
      status: "active",
      dateJoined: "Feb 27, 2026",
    },
    {
      id: "c4",
      name: "Marcus Lindqvist",
      initials: "ML",
      email: "marcus@nordicware.se",
      company: "Nordicware",
      status: "inactive",
      dateJoined: "Jan 09, 2026",
    },
    {
      id: "c5",
      name: "Sofia Mercado",
      initials: "SM",
      email: "sofia@hellopetal.com",
      company: "Petal & Co",
      status: "active",
      dateJoined: "May 21, 2026",
    },
    {
      id: "c6",
      name: "Ethan Okafor",
      initials: "EO",
      email: "ethan@vantagebuild.com",
      company: "Vantage Build",
      status: "pending",
      dateJoined: "Jun 03, 2026",
    },
  ];
  
  export const activity: ActivityItem[] = [
    {
      id: "a1",
      type: "invoice_sent",
      title: "Invoice #2291 sent",
      description: "Sent to Northbridge Capital for $4,200.00",
      time: "12 min ago",
    },
    {
      id: "a2",
      type: "client_registered",
      title: "New client registered",
      description: "Ethan Okafor joined from Vantage Build",
      time: "1 hour ago",
    },
    {
      id: "a3",
      type: "message_received",
      title: "New message received",
      description: "Sofia Mercado replied in Petal & Co thread",
      time: "3 hours ago",
    },
    {
      id: "a4",
      type: "project_approved",
      title: "Project approved",
      description: "\"Brand refresh\" approved by Orbital Goods",
      time: "Yesterday",
    },
    {
      id: "a5",
      type: "payment_received",
      title: "Payment received",
      description: "$1,890.00 received from Kessler Studio",
      time: "Yesterday",
    },
  ];
  
  export const tasks: Task[] = [
    {
      id: "t1",
      title: "Finalize Q2 proposal for Northbridge",
      priority: "high",
      dueDate: "Today",
      completed: false,
    },
    {
      id: "t2",
      title: "Review Petal & Co brand assets",
      priority: "medium",
      dueDate: "Tomorrow",
      completed: false,
    },
    {
      id: "t3",
      title: "Send invoice reminder to Nordicware",
      priority: "high",
      dueDate: "Today",
      completed: false,
    },
    {
      id: "t4",
      title: "Onboard Ethan Okafor to portal",
      priority: "low",
      dueDate: "Jun 19",
      completed: true,
    },
    {
      id: "t5",
      title: "Prepare June analytics summary",
      priority: "medium",
      dueDate: "Jun 21",
      completed: false,
    },
  ];
  
  export const team: TeamMember[] = [
    { id: "m1", name: "John Davenport", initials: "JD", role: "Founder", online: true },
    { id: "m2", name: "Rachel Tan", initials: "RT", role: "Designer", online: true },
    { id: "m3", name: "Oliver Beck", initials: "OB", role: "Engineer", online: false },
    { id: "m4", name: "Maya Singh", initials: "MS", role: "PM", online: true },
    { id: "m5", name: "Leo Fischer", initials: "LF", role: "Engineer", online: false },
  ];
  
  export const documents: DocumentItem[] = [
    { id: "d1", name: "Northbridge_MSA_v3.pdf", kind: "pdf", size: "1.2 MB", updatedAt: "2h ago" },
    { id: "d2", name: "Brand_Guidelines.sheet", kind: "sheet", size: "640 KB", updatedAt: "5h ago" },
    { id: "d3", name: "Q2_Proposal_Draft.doc", kind: "doc", size: "884 KB", updatedAt: "Yesterday" },
    { id: "d4", name: "Moodboard_Final.png", kind: "image", size: "3.4 MB", updatedAt: "2 days ago" },
  ];
  
  export const messages: MessageItem[] = [
    {
      id: "ms1",
      sender: "Sofia Mercado",
      initials: "SM",
      preview: "Loved the new direction, just one small note on the...",
      time: "10m",
      unread: true,
    },
    {
      id: "ms2",
      sender: "Daniel Kessler",
      initials: "DK",
      preview: "Can we push the call to Thursday afternoon instead?",
      time: "47m",
      unread: true,
    },
    {
      id: "ms3",
      sender: "Priya Anand",
      initials: "PA",
      preview: "Thanks for the quick turnaround on this, looks great.",
      time: "3h",
      unread: false,
    },
    {
      id: "ms4",
      sender: "Marcus Lindqvist",
      initials: "ML",
      preview: "Following up on the invoice from last week.",
      time: "1d",
      unread: false,
    },
  ];
  
  export const payments: PaymentItem[] = [
    { id: "p1", client: "Kessler Studio", amount: 1890, status: "paid", date: "Jun 16" },
    { id: "p2", client: "Orbital Goods", amount: 3200, status: "paid", date: "Jun 14" },
    { id: "p3", client: "Nordicware", amount: 980, status: "pending", date: "Jun 12" },
    { id: "p4", client: "Petal & Co", amount: 2150, status: "failed", date: "Jun 09" },
  ];
  
  export const statCards: StatCardData[] = [
    {
      id: "s1",
      label: "Total Clients",
      value: "248",
      change: "+12.4%",
      trend: "up",
      sparkline: [4, 6, 5, 8, 7, 9, 11, 10, 13],
    },
    {
      id: "s2",
      label: "Active Projects",
      value: "37",
      change: "+4.1%",
      trend: "up",
      sparkline: [12, 11, 13, 12, 14, 13, 15, 16, 15],
    },
    {
      id: "s3",
      label: "Revenue (MTD)",
      value: "$84,290",
      change: "+18.9%",
      trend: "up",
      sparkline: [20, 24, 22, 28, 30, 27, 33, 36, 40],
    },
    {
      id: "s4",
      label: "Pending Invoices",
      value: "9",
      change: "-6.2%",
      trend: "down",
      sparkline: [16, 15, 14, 15, 13, 12, 11, 10, 9],
    },
  ];
  
  export const revenueData: RevenuePoint[] = [
    { month: "Jan", value: 42 },
    { month: "Feb", value: 51 },
    { month: "Mar", value: 47 },
    { month: "Apr", value: 63 },
    { month: "May", value: 58 },
    { month: "Jun", value: 84 },
  ];
  