export type OrderShareForm = {
  currentGrams: number;
  onDelete: () => Promise<void>;
  onSave: (grams: number) => Promise<void>;
};
