"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { submitSkillAssessment } from "@/actions/skill-assessment";

const CATEGORY_COLORS: Record<string, string> = {
  TECHNICAL: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  SOFT: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  LEADERSHIP: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300",
  DOMAIN: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300",
};

const LEVEL_LABELS: Record<number, string> = {
  1: "Beginner",
  2: "Basic",
  3: "Intermediate",
  4: "Advanced",
  5: "Expert",
};

interface SkillItem {
  id: string;
  name: string;
  category: string;
  currentLevel: number;
}

interface SkillAssessmentFormProps {
  skills: SkillItem[];
}

export function SkillAssessmentForm({ skills }: SkillAssessmentFormProps) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  // Initialize skill levels from props
  const [levels, setLevels] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const skill of skills) {
      map[skill.id] = skill.currentLevel;
    }
    return map;
  });

  function handleLevelChange(skillId: string, value: number[]) {
    setLevels((prev) => ({ ...prev, [skillId]: value[0] }));
  }

  // Group skills by category
  const groupedSkills: Record<string, SkillItem[]> = {};
  for (const skill of skills) {
    if (!groupedSkills[skill.category]) {
      groupedSkills[skill.category] = [];
    }
    groupedSkills[skill.category].push(skill);
  }

  const categoryOrder = ["TECHNICAL", "SOFT", "LEADERSHIP", "DOMAIN"];
  const sortedCategories = Object.keys(groupedSkills).sort(
    (a, b) => categoryOrder.indexOf(a) - categoryOrder.indexOf(b)
  );

  async function handleSubmit() {
    setSubmitting(true);
    try {
      const skillsData = skills.map((skill) => ({
        skillId: skill.id,
        level: levels[skill.id] ?? skill.currentLevel,
      }));

      const result = await submitSkillAssessment({ skills: skillsData });
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Skill assessment submitted successfully!");
      setOpen(false);
      router.refresh();
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <CheckCircle2 className="mr-2 h-4 w-4" />
          Assess Skills
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Skill Assessment</DialogTitle>
          <DialogDescription>
            Rate your proficiency level for each skill from 1 (Beginner) to 5 (Expert).
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto space-y-6 py-4">
          {sortedCategories.map((category) => (
            <div key={category}>
              <div className="flex items-center gap-2 mb-3">
                <h3 className="text-sm font-semibold">
                  {category.charAt(0) + category.slice(1).toLowerCase()}
                </h3>
                <Badge
                  className={`text-[10px] px-2 py-0.5 ${CATEGORY_COLORS[category] || ""}`}
                >
                  {groupedSkills[category].length}
                </Badge>
              </div>
              <div className="space-y-4">
                {groupedSkills[category].map((skill) => (
                  <div key={skill.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{skill.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {levels[skill.id]} - {LEVEL_LABELS[levels[skill.id]] ?? ""}
                      </span>
                    </div>
                    <Slider
                      min={1}
                      max={5}
                      step={1}
                      value={[levels[skill.id]]}
                      onValueChange={(value) => handleLevelChange(skill.id, value)}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
          >
            {submitting ? "Submitting..." : "Submit Assessment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
