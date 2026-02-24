"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";

import { wellbeingCheckinSchema, type WellbeingCheckinInput } from "@/lib/schemas/wellbeing";
import { submitCheckin } from "@/actions/wellbeing";

const sliderFields = [
  {
    name: "energyLevel" as const,
    labelKey: "energyLevel",
    fallback: "Energy Level",
    labels: ["Very Low", "Low", "Moderate", "High", "Very High"],
    emojis: ["\u{1F6AB}", "\u{1F50B}", "\u26A1", "\u{1F525}", "\u{1F680}"],
  },
  {
    name: "stressLevel" as const,
    labelKey: "stressLevel",
    fallback: "Stress Level",
    labels: ["Very Low", "Low", "Moderate", "High", "Very High"],
    emojis: ["\u{1F60C}", "\u{1F642}", "\u{1F610}", "\u{1F61F}", "\u{1F630}"],
  },
  {
    name: "workloadRating" as const,
    labelKey: "workload",
    fallback: "Workload",
    labels: ["Very Light", "Light", "Moderate", "Heavy", "Very Heavy"],
    emojis: ["\u{1F343}", "\u{1F33F}", "\u2696\uFE0F", "\u{1F4E6}", "\u{1F3CB}\uFE0F"],
  },
  {
    name: "sleepQuality" as const,
    labelKey: "sleepQuality",
    fallback: "Sleep Quality",
    labels: ["Very Poor", "Poor", "Fair", "Good", "Excellent"],
    emojis: ["\u{1F634}", "\u{1F62A}", "\u{1F636}", "\u{1F60A}", "\u{1F31F}"],
  },
  {
    name: "workLifeBalance" as const,
    labelKey: "workLifeBalance",
    fallback: "Work-Life Balance",
    labels: ["Very Poor", "Poor", "Fair", "Good", "Excellent"],
    emojis: ["\u{1F6AB}", "\u2696\uFE0F", "\u{1F610}", "\u{1F44D}", "\u{1F389}"],
  },
  {
    name: "mood" as const,
    labelKey: "mood",
    fallback: "Mood",
    labels: ["Very Low", "Low", "Neutral", "Good", "Great"],
    emojis: ["\u{1F61E}", "\u{1F641}", "\u{1F610}", "\u{1F642}", "\u{1F60A}"],
  },
] as const;

export function WellbeingCheckinForm() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations("wellbeing");

  const form = useForm<WellbeingCheckinInput>({
    resolver: zodResolver(wellbeingCheckinSchema),
    defaultValues: {
      energyLevel: 3,
      stressLevel: 3,
      workloadRating: 3,
      sleepQuality: 3,
      workLifeBalance: 3,
      mood: 3,
      notes: "",
    },
  });

  async function onSubmit(data: WellbeingCheckinInput) {
    try {
      const result = await submitCheckin(data);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Check-in submitted successfully!");
      setOpen(false);
      form.reset();
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Submit Check-in
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Wellbeing Check-in</DialogTitle>
          <DialogDescription>
            Rate how you are feeling across different dimensions (1-5 scale).
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {sliderFields.map((field) => (
              <FormField
                key={field.name}
                control={form.control}
                name={field.name}
                render={({ field: formField }) => {
                  const currentIndex = formField.value - 1;
                  return (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <FormLabel>
                          {(() => {
                            try {
                              return t(field.labelKey);
                            } catch {
                              return field.fallback;
                            }
                          })()}
                        </FormLabel>
                        <span className="text-sm text-muted-foreground">
                          {field.emojis[currentIndex]} {field.labels[currentIndex]} ({formField.value}/5)
                        </span>
                      </div>
                      <FormControl>
                        <Slider
                          min={1}
                          max={5}
                          step={1}
                          value={[formField.value]}
                          onValueChange={([val]) => formField.onChange(val)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  );
                }}
              />
            ))}

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Any additional thoughts or context..."
                      className="resize-none"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "Submitting..." : "Submit Check-in"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
