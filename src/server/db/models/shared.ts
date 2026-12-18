export const contentFields = {
  status: { type: String, enum: ["draft", "published", "archived"] as const, default: "draft" as const },
  sortOrder: { type: Number, default: 0 },
};

export const timestamps = { timestamps: true, versionKey: false } as const;
