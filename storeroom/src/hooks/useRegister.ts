import { useState } from "react";
import apiRequest from "@/lib/api";

export const useRegister = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const register = async (
    organizationName: string,
    organizationType: string,
    location: string,
    contact: string,
    name: string,
    email: string,
    password: string,
  ) => {
    try {
      setLoading(true);
      setError(null);

      const response = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          organizationName,
          organizationType,
          location,
          contact,
          name,
          email,
          password,
          role: "OWNER", // Adding the role as specified in your backend
        }),
      });

      return response;
    } catch (err: any) {
      setError(err.message || "Registration failed. Please try again.");
      throw err; // Re-throw so the component can handle it if needed
    } finally {
      setLoading(false);
    }
  };

  return {
    register,
    loading,
    error,
  };
};
