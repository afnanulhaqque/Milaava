export const packageOfferings = [
  {
    name: "Basic",
    price: 499,
    description: "Budget friendly",
    features: [
      "Card design: Standard",
      "Personalization: Yes",
      "Revisions: 1",
      "File format: JPG",
      "Animation: No",
      "Priority delivery: No",
    ],
  },
  {
    name: "Premium",
    price: 999,
    description: "Most popular",
    featured: true,
    features: [
      "Card design: Premium",
      "Personalization: Yes",
      "Revisions: 2",
      "File format: JPG, PDF",
      "Animation: Optional paid add-on",
      "Priority delivery: No",
    ],
  },
  {
    name: "Luxury",
    price: 1999,
    description: "Exclusive",
    features: [
      "Card design: Exclusive",
      "Personalization: Yes",
      "Revisions: 3",
      "File format: JPG, PDF",
      "Animation: Included",
      "Priority delivery: Yes",
    ],
  },
] as const;
