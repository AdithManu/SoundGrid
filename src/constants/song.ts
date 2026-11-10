import { createListCollection } from "@chakra-ui/react";

// color codes for difficulty UI
export const difficultyColor = {
  Beginner: "green",
  Intermediate: "yellow",
  Advanced: "red",
} as const;


// select dropdown array collection with chakra data type
export const difficultyOptions = createListCollection({
  items: [
    { label: "Beginner", value: "Beginner" },
    { label: "Intermediate", value: "Intermediate" },
    { label: "Advanced", value: "Advanced" },
  ],
});