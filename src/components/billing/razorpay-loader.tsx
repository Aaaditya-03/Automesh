"use client"

import { useEffect, useState } from "react";

export function useRazorpay() {
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        script.onload = () => setIsLoaded(true);
        script.onerror = () => console.error("Razorpay SDK failed to load");

        document.body.appendChild(script);

        return () => {
            // Cleanup if needed, but usually we leave it
            // document.body.removeChild(script); 
        };
    }, []);

    return isLoaded;
}
