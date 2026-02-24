"use client";

import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

import { surveySchema, type SurveyInput } from "@/lib/schemas/survey";
import { createSurvey } from "@/actions/survey";

const SURVEY_TYPES = [
  { value: "ENGAGEMENT", label: "Engagement" },
  { value: "ENPS", label: "eNPS" },
  { value: "PULSE", label: "Pulse" },
  { value: "CUSTOM", label: "Custom" },
] as const;

const QUESTION_TYPES = [
  { value: "RATING", label: "Rating" },
  { value: "TEXT", label: "Text" },
  { value: "MULTIPLE_CHOICE", label: "Multiple Choice" },
  { value: "ENPS", label: "eNPS" },
] as const;

export function SurveyBuilderForm() {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const t = useTranslations("engagement");

  const form = useForm<SurveyInput>({
    resolver: zodResolver(surveySchema),
    defaultValues: {
      title: "",
      description: "",
      type: "ENGAGEMENT",
      isAnonymous: true,
      questions: [
        {
          text: "",
          type: "RATING",
          options: "",
          required: true,
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "questions",
  });

  async function onSubmit(data: SurveyInput) {
    try {
      const result = await createSurvey(data);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Survey created successfully!");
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
          Create Survey
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create Survey</DialogTitle>
          <DialogDescription>
            Build a new survey with custom questions.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Survey Title */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Q1 Employee Engagement Survey"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (optional)</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe the purpose of this survey..."
                      className="resize-none"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Type + Anonymous Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Survey Type */}
              <FormField
                control={form.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {SURVEY_TYPES.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Anonymous Checkbox */}
              <FormField
                control={form.control}
                name="isAnonymous"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-end space-x-3 space-y-0 pb-2">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Anonymous responses</FormLabel>
                    </div>
                  </FormItem>
                )}
              />
            </div>

            {/* Questions Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Questions</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    append({
                      text: "",
                      type: "RATING",
                      options: "",
                      required: true,
                    })
                  }
                >
                  <Plus className="mr-1 h-4 w-4" />
                  Add Question
                </Button>
              </div>

              {fields.map((field, index) => (
                <QuestionCard
                  key={field.id}
                  index={index}
                  form={form}
                  canRemove={fields.length > 1}
                  onRemove={() => remove(index)}
                />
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
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting
                  ? "Creating..."
                  : "Create Survey"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function QuestionCard({
  index,
  form,
  canRemove,
  onRemove,
}: {
  index: number;
  form: ReturnType<typeof useForm<SurveyInput>>;
  canRemove: boolean;
  onRemove: () => void;
}) {
  const questionType = form.watch(`questions.${index}.type`);

  return (
    <div className="relative rounded-lg border p-4 space-y-4">
      {/* Remove button */}
      {canRemove && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="absolute top-2 right-2 h-8 w-8 p-0"
          onClick={onRemove}
        >
          <X className="h-4 w-4" />
        </Button>
      )}

      <div className="text-xs font-medium text-muted-foreground">
        Q{index + 1}
      </div>

      {/* Question Text */}
      <FormField
        control={form.control}
        name={`questions.${index}.text`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Question</FormLabel>
            <FormControl>
              <Input
                placeholder="e.g., How satisfied are you with your role?"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Question Type */}
        <FormField
          control={form.control}
          name={`questions.${index}.type`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Type</FormLabel>
              <Select
                onValueChange={field.onChange}
                defaultValue={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {QUESTION_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Required Checkbox */}
        <FormField
          control={form.control}
          name={`questions.${index}.required`}
          render={({ field }) => (
            <FormItem className="flex flex-row items-end space-x-3 space-y-0 pb-2">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Required</FormLabel>
              </div>
            </FormItem>
          )}
        />
      </div>

      {/* Options (only for MULTIPLE_CHOICE) */}
      {questionType === "MULTIPLE_CHOICE" && (
        <FormField
          control={form.control}
          name={`questions.${index}.options`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Options</FormLabel>
              <FormControl>
                <Textarea
                  placeholder={"One option per line\ne.g.:\nStrongly Agree\nAgree\nNeutral\nDisagree\nStrongly Disagree"}
                  className="resize-none"
                  rows={4}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
    </div>
  );
}
