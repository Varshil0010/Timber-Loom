export const inquiryStatuses = ['New', 'Contacted', 'Closed - Purchased', 'Closed - Not Purchased'] as const;
export type InquiryStatus = (typeof inquiryStatuses)[number];
