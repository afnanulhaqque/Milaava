export type EventCategory = {
  name: string;
  icon: string;
  events: string[];
};

export const eventCategories: EventCategory[] = [
  {
    name: "Wedding",
    icon: "sparkles",
    events: ["Engagement", "Mayun", "Mehndi", "Baraat", "Rukhsati", "Walima"],
  },
  {
    name: "Religious",
    icon: "moon",
    events: ["Nikkah", "Aqiqah", "Milad", "Quran Khwani", "Eid"],
  },
  {
    name: "Birthday",
    icon: "cake",
    events: ["Kids", "Adults", "Milestone"],
  },
  {
    name: "Family",
    icon: "users",
    events: ["Reunion", "Dinner", "Get Together"],
  },
  {
    name: "Anniversary",
    icon: "heart",
    events: ["Wedding", "Silver Jubilee", "Golden Jubilee"],
  },
  {
    name: "Baby",
    icon: "baby",
    events: ["Baby Shower", "Gender Reveal", "Welcome Baby"],
  },
  {
    name: "Graduation",
    icon: "graduation",
    events: ["School", "University", "Convocation"],
  },
  {
    name: "House Events",
    icon: "home",
    events: ["Housewarming", "New Home"],
  },
  {
    name: "Parties",
    icon: "music",
    events: ["Bridal Shower", "Farewell", "Theme Party"],
  },
  {
    name: "Other",
    icon: "sparkles",
    events: ["Custom Occasions"],
  },
];
