"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { enrollInTraining, unenrollFromTraining } from "@/actions/training";

interface TrainingEnrollButtonProps {
  trainingId: string;
  isEnrolled: boolean;
}

export function TrainingEnrollButton({ trainingId, isEnrolled }: TrainingEnrollButtonProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleClick() {
    setLoading(true);
    try {
      const result = isEnrolled
        ? await unenrollFromTraining({ trainingId })
        : await enrollInTraining({ trainingId });

      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success(isEnrolled ? "Successfully unenrolled" : "Successfully enrolled");
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      size="sm"
      variant={isEnrolled ? "destructive" : "default"}
      className={isEnrolled ? "" : "bg-green-600 hover:bg-green-700 text-white"}
      disabled={loading}
      onClick={handleClick}
    >
      {loading
        ? isEnrolled
          ? "Unenrolling..."
          : "Enrolling..."
        : isEnrolled
          ? "Unenroll"
          : "Enroll"}
    </Button>
  );
}
