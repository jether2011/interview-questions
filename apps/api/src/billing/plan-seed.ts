/** Canonical plan catalog — seeded idempotently. Prices are editable data. */
export const PLAN_SEED = [
  {
    key: 'lite', name: 'Lite', priceCents: 900, currency: 'usd', sortOrder: 1,
    limits: { maxPrivateTopics: 10, maxPrivateQuestions: 200, aiAccess: false, videoRendersPerMonth: 2 },
    features: ['10 private topics', '200 private questions', '2 video renders/mo']
  },
  {
    key: 'pro', name: 'Pro', priceCents: 1900, currency: 'usd', sortOrder: 2,
    limits: { maxPrivateTopics: 100, maxPrivateQuestions: 2000, aiAccess: false, videoRendersPerMonth: 10 },
    features: ['100 private topics', '2000 private questions', '10 video renders/mo']
  },
  {
    key: 'premium', name: 'Premium', priceCents: 3900, currency: 'usd', sortOrder: 3,
    limits: { maxPrivateTopics: -1, maxPrivateQuestions: -1, aiAccess: true, videoRendersPerMonth: 60 },
    features: ['unlimited private content', 'AI access', '60 video renders/mo']
  }
] as const;
