import { siteConfig } from "@/config/site";

const { contact } = siteConfig;

export const whatsappUrl = `https://wa.me/${contact.whatsapp}`;
export const contactAnchor = "enquiry";

export type TopicId = "appointment" | "referral" | "order" | "hire" | "training" | "feedback" | "general";

export type FieldSpec = {
  name: string;
  label: string;
  type: "text" | "email" | "tel" | "number" | "date" | "select";
  options?: string[];
  required?: boolean;
  placeholder?: string;
  /** Spans both columns on larger screens. */
  wide?: boolean;
};

export type Topic = {
  id: TopicId;
  label: string;
  summary: string;
  fields: FieldSpec[];
};

const services = [
  "Pulmonary rehabilitation",
  "Airway clearance",
  "Breathing pattern retraining",
  "Sleep assessment or study",
  "Spirometry",
  "CPAP or bilevel setup",
  "Oxygen therapy",
  "Cough assist",
  "Equipment setup or orientation",
  "Not sure yet",
];

const courses = [
  "Pulmonary rehabilitation",
  "Non-invasive ventilation",
  "Respiratory assessment",
  "Spirometry and ABG interpretation",
  "Facility workshop",
  "Something else",
];

export const hireEquipment = [
  "Oxygen concentrator",
  "Oxygen cylinder",
  "CPAP machine",
  "Bilevel machine",
  "Clinical ventilator",
  "Hospital bed",
  "Wheelchair",
  "Portable suction machine",
  "Commode or shower chair",
  "Overbed table",
  "Walking frame or rollator",
  "Other equipment",
];
const yesNo = ["Yes", "No", "Not sure"];

export const enquiryForOptions = ["Myself", "Someone I care for", "A patient I am referring", "A facility or organisation"];
export const replyOptions = ["Phone call", "WhatsApp", "Email"];
export const replyTimeOptions = ["Any time", "Morning", "Afternoon", "Evening"];

export const topics: Topic[] = [
  {
    id: "appointment",
    label: "Book an appointment",
    summary: "Physiotherapy, sleep services or equipment setup",
    fields: [
      { name: "service", label: "Which service?", type: "select", options: services, required: true },
      { name: "hasReferral", label: "Referral or prescription?", type: "select", options: yesNo, required: true },
      { name: "preferredTime", label: "Preferred days or times", type: "text", placeholder: "For example, weekday mornings", wide: true },
    ],
  },
  {
    id: "referral",
    label: "Refer a patient",
    summary: "For clinicians and discharge teams",
    fields: [
      { name: "role", label: "Your role", type: "select", options: ["Doctor", "Physiotherapist", "Nurse", "Discharge team", "Other clinician"], required: true },
      { name: "service", label: "Service requested", type: "select", options: services, required: true },
      { name: "timing", label: "Preferred timing", type: "text", placeholder: "For example, before discharge on Friday", wide: true },
    ],
  },
  {
    id: "order",
    label: "Order or get a quote",
    summary: "Devices, accessories and facility quotes",
    fields: [
      { name: "product", label: "Product or model", type: "text", required: true, placeholder: "For example, AirSense 11 or a pulse oximeter", wide: true },
      { name: "quantity", label: "Quantity", type: "number", required: true, placeholder: "1" },
      { name: "setup", label: "Setup or orientation needed?", type: "select", options: yesNo },
    ],
  },
  {
    id: "hire",
    label: "Hire equipment",
    summary: "Oxygen, PAP devices and beds",
    fields: [
      { name: "equipment", label: "Equipment", type: "select", options: hireEquipment, required: true },
      { name: "startDate", label: "Start date", type: "date", required: true },
      { name: "duration", label: "Hire period", type: "select", options: ["Under 1 week", "1 to 4 weeks", "1 to 3 months", "Longer than 3 months", "Not sure"] },
      { name: "discharge", label: "For a hospital discharge?", type: "select", options: ["Yes", "No"] },
    ],
  },
  {
    id: "training",
    label: "Staff training",
    summary: "Workshops and courses for care teams",
    fields: [
      { name: "course", label: "Course", type: "select", options: courses, required: true },
      { name: "groupSize", label: "Group size", type: "select", options: ["1 to 5", "6 to 10", "11 to 20", "21 to 40", "More than 40"] },
      { name: "roles", label: "Staff roles attending", type: "text", placeholder: "For example, nurses and physiotherapists" },
      { name: "preferredDates", label: "Preferred dates", type: "text", placeholder: "For example, March 2027" },
    ],
  },
  {
    id: "feedback",
    label: "Feedback or complaint",
    summary: "Shared privately with our team",
    fields: [
      { name: "kind", label: "Type", type: "select", options: ["Feedback", "Complaint", "Compliment"], required: true },
      { name: "serviceArea", label: "Which service was it about?", type: "select", options: [...services.slice(0, -1), "Equipment order or hire", "Training", "Something else"] },
    ],
  },
  {
    id: "general",
    label: "General question",
    summary: "Anything else",
    fields: [],
  },
];

export const topicIds = topics.map((topic) => topic.id);

export function isTopicId(value: unknown): value is TopicId {
  return typeof value === "string" && (topicIds as string[]).includes(value);
}

export const faqs = [
  {
    question: "Do I need a referral?",
    answer: "Not always. Some services, such as sleep studies or equipment setup, may need a clinician's referral, prescription or report. Tell us what you have and we will explain what is needed.",
  },
  {
    question: "How do I send a prescription, sleep report or test results?",
    answer: "Please don't attach them to the enquiry form. After we reply, we will tell you how to share clinical documents securely with the right person.",
  },
  {
    question: "What should I bring to an appointment?",
    answer: "We confirm this when we book. It usually includes your referral or prescription, any recent reports and any equipment you already use, such as a CPAP machine and mask.",
  },
  {
    question: "Can you deliver and set up equipment?",
    answer: "Add your delivery town and whether you need setup or orientation to the form. We will confirm delivery, setup and any costs in our reply.",
  },
  {
    question: "Is this the right place for an emergency?",
    answer: "No. If someone is struggling to breathe or needs urgent care, call 999 or 112, or go to the nearest emergency department.",
  },
];
