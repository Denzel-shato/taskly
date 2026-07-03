"use client";

import { useEffect, useState } from "react";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/app/lib/firebase/client";

export function useClientStats(uid: string | undefined) {
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    pending: 0,
    totalRevenue: 0,
    newThisMonth: 0,
    revenueLastYear: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) return;

    (async () => {
      const q = query(collection(db, "agencyClients"), where("uid", "==", uid));
      const snap = await getDocs(q);

      const now = new Date();
      const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const startOfLastYear = new Date(now.getFullYear() - 1, now.getMonth(), 1);
      const endOfLastYearWindow = new Date(now.getFullYear() - 1, now.getMonth() + 1, 1);

      let total = 0, active = 0, pending = 0, totalRevenue = 0, newThisMonth = 0, revenueLastYear = 0;

      snap.forEach((doc) => {
        const data = doc.data();
        total += 1;
        if (data.status === "active") active += 1;
        if (data.status === "pending") pending += 1;

        const revenue = typeof data.revenue === "number" ? data.revenue : 0;
        totalRevenue += revenue;

        const createdDate = data.createdAt?.toDate?.();
        if (createdDate) {
          if (createdDate >= startOfThisMonth) newThisMonth += 1;
          if (createdDate >= startOfLastYear && createdDate < endOfLastYearWindow) {
            revenueLastYear += revenue;
          }
        }
      });

      setStats({ total, active, pending, totalRevenue, newThisMonth, revenueLastYear });
      setLoading(false);
    })();
  }, [uid]);

  return { stats, loading };
}