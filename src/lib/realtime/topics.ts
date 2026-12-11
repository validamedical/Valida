/**
 * Public live-update channels. Messages carry no data: they only tell open pages to fetch again,
 * so nothing private is ever broadcast. Shared by the server (sender) and browser (listener).
 */
export const LIVE_EVENT = "changed";
export const REVIEWS_TOPIC = "site-reviews";
export const orderTopic = (reference: string) => `order-${reference.toLowerCase()}`;
export const PUBLICATIONS_TOPIC = "site-publications";
