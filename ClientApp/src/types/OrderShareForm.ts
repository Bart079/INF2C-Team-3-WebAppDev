export type OrderShareForm = {
  currentGrams: number;
  onSave: (grams: number) => Promise<void>;
};
