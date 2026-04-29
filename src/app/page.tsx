"use client";

import { useEffect } from "react";
import SplashScreen from "@/components/shared/SplashScreen";
import { isLoggedIn } from "@/lib/auth";

export default function SplashPage() {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      window.location.replace(isLoggedIn() ? "/dashboard" : "/login");
    }, 1500);

    return () => window.clearTimeout(timer);
  }, []);

  return <SplashScreen />;
}
