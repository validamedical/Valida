import type { TopicId } from "@/components/contact/contactData";

export type ServiceGroup = {
  id: string;
  number: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  subservices: Subservice[];
  modalSummary: string;
  modalPoints: string[];
};

export type Subservice = {
  id: string;
  title: string;
  image: string;
  imageAlt: string;
  summary: string;
  details: string[];
};

export const serviceGroups: ServiceGroup[] = [
  {
    id: "cardiopulmonary-physiotherapy",
    number: "01",
    title: "Cardiopulmonary physiotherapy",
    description: "Practical physiotherapy for people whose breathing, strength or endurance is making everyday activity harder.",
    image: "/services/cardiopulmonary-physiotherapy.png",
    imageAlt: "Physiotherapist guiding a patient through a seated resistance exercise in a bright rehabilitation room",
    subservices: [
      {
        id: "pulmonary-rehabilitation-assessment",
        title: "Pulmonary rehabilitation assessment",
        image: "/services/subservices/pulmonary-rehabilitation-assessment.png",
        imageAlt: "Physiotherapist observing a patient walking during a pulmonary rehabilitation assessment",
        summary: "A measured starting point for building stamina, strength and confidence with everyday activity.",
        details: ["We review symptoms, activity tolerance, strength and goals.", "Simple measures help shape a pace that is safe and useful for you.", "The assessment informs a programme and a clear follow-up plan."],
      },
      {
        id: "airway-clearance",
        title: "Airway clearance assessment and coaching",
        image: "/services/subservices/airway-clearance.png",
        imageAlt: "Physiotherapist coaching a patient through an airway clearance breathing technique",
        summary: "Practical coaching to help people move and clear airway secretions more effectively.",
        details: ["We observe breathing and coughing patterns before choosing a technique.", "You practise a method that matches your condition and daily routine.", "Caregivers can join the session when support at home is needed."],
      },
      {
        id: "breathing-pattern-retraining",
        title: "Breathing pattern assessment and retraining",
        image: "/services/subservices/breathing-pattern-retraining.png",
        imageAlt: "Clinician guiding a patient through a calm breathing pattern exercise",
        summary: "Guided practice for more comfortable, efficient breathing during rest and activity.",
        details: ["We look at how the chest, ribs and abdomen move while you breathe.", "Exercises are introduced gradually and linked to the situations that feel difficult.", "Progress is reviewed against your own goals rather than a fixed routine."],
      },
      {
        id: "progress-review-caregiver-guidance",
        title: "Progress review and caregiver guidance",
        image: "/services/subservices/progress-review-caregiver-guidance.png",
        imageAlt: "Physiotherapist reviewing a home breathing routine with a patient and caregiver",
        summary: "A practical check-in to keep a home routine realistic, safe and useful.",
        details: ["We review what is working, what is difficult and what has changed.", "The plan can be adjusted to match energy, symptoms and available support.", "Caregivers receive a clear demonstration and simple prompts for home practice."],
      },
    ],
    modalSummary: "The first step is an assessment of your breathing, activity, strength and goals. A plan may combine individually paced endurance or strength work, breathing techniques, airway clearance education and progress reviews.",
    modalPoints: [
      "Bring a referral, recent clinical notes and a list of current medicines if available.",
      "The programme is adjusted to your condition, symptoms and day-to-day goals.",
      "Caregivers can be included when a home routine or airway clearance technique needs support.",
    ],
  },
  {
    id: "clinical-assessments",
    number: "02",
    title: "Clinical assessments",
    description: "A clear starting point when a clinician has requested more information about breathing, sleep or exercise tolerance.",
    image: "/services/clinical-assessment.png",
    imageAlt: "Clinician checking a patient's fingertip with a pulse oximeter during a calm assessment",
    subservices: [
      {
        id: "sleep-assessment",
        title: "Sleep assessment and diagnostic pathways",
        image: "/services/subservices/sleep-assessment.png",
        imageAlt: "Clinician fitting a home sleep test sensor to a patient",
        summary: "A structured route from the sleep concern raised by a clinician to the right diagnostic test.",
        details: ["We help arrange the pathway recommended by the referring clinician.", "Home testing may use a small oximeter and breathing sensors; some people need a laboratory study.", "Results are returned through the agreed clinical reporting route."],
      },
      {
        id: "spirometry",
        title: "Spirometry, where confirmed",
        image: "/services/subservices/spirometry.png",
        imageAlt: "Patient performing a spirometry breathing test while a clinician coaches technique",
        summary: "A coached breathing test that measures how air moves in and out of the lungs.",
        details: ["The clinician explains the manoeuvre and checks the mouthpiece and nose clip.", "Several good-quality efforts may be needed for a reliable result.", "The report is interpreted with the clinical history and referral question."],
      },
      {
        id: "arterial-blood-gas-testing",
        title: "Point-of-care arterial blood gas testing",
        image: "/services/subservices/arterial-blood-gas-testing.png",
        imageAlt: "Clinician taking an arterial blood gas sample from a patient's wrist",
        summary: "A carefully performed blood sample that helps assess oxygen, carbon dioxide and acid-base balance when arranged by a clinician.",
        details: ["The test is performed only when clinically requested and appropriately arranged.", "A trained clinician takes the sample with infection-control and sharps-safety measures.", "The result is handled within the referring team's clinical decision pathway."],
      },
      {
        id: "reports-prescriptions-review",
        title: "Review of existing reports and prescriptions",
        image: "/services/subservices/reports-prescriptions-review.png",
        imageAlt: "Clinician and patient reviewing a medical report alongside a respiratory device case",
        summary: "A calm review of the information already available before a service, test or device is arranged.",
        details: ["Bring referrals, reports, prescriptions and current device details when available.", "We help identify the practical next step and any information still needed.", "A review supports coordination; it does not replace the prescribing clinician's assessment."],
      },
    ],
    modalSummary: "Assessments are chosen with the referring clinician and depend on the question being asked. A sleep pathway may involve a home sleep test or laboratory study; spirometry measures airflow, while an arterial blood gas test measures gases in a blood sample.",
    modalPoints: [
      "Bring the referral, previous reports and any current prescription or device information.",
      "Testing should be performed with the appropriate equipment, trained staff and a clear reporting route.",
      "Results are explained through the agreed clinical pathway rather than treated as a stand-alone diagnosis.",
    ],
  },
  {
    id: "equipment-support",
    number: "03",
    title: "Equipment setup and support",
    description: "Help with equipment already recommended, from selection and setup to practical instruction and follow-up.",
    image: "/services/equipment-support.png",
    imageAlt: "Care specialist showing a caregiver how to connect a mask and tubing to a bedside therapy device",
    subservices: [
      {
        id: "cpap-bilevel-setup",
        title: "CPAP and bilevel setup",
        image: "/services/subservices/cpap-bilevel-setup.png",
        imageAlt: "Respiratory specialist connecting a PAP device, tubing and mask for a patient",
        summary: "A clear, hands-on setup after a clinician has recommended positive airway pressure therapy.",
        details: ["We check the device, tubing, humidification and mask against the prescription.", "The patient sees how to connect, start and safely store the equipment.", "Follow-up questions and troubleshooting routes are agreed before you leave."],
      },
      {
        id: "mask-fitting",
        title: "Mask fitting and troubleshooting",
        image: "/services/subservices/mask-fitting.png",
        imageAlt: "Clinician adjusting the straps and seal of a non-invasive ventilation mask",
        summary: "Small adjustments can make a therapy mask more comfortable and easier to use consistently.",
        details: ["We check the size, seal, strap tension and the patient's comfort.", "Common leak, dryness and pressure concerns are worked through step by step.", "Any clinical change that needs the prescriber is referred back to the right team."],
      },
      {
        id: "caregiver-orientation",
        title: "Caregiver orientation",
        image: "/services/subservices/caregiver-orientation.png",
        imageAlt: "Clinician teaching a caregiver how to wash and reconnect a PAP mask and tubing",
        summary: "Practical instruction for the person helping a patient use and care for their equipment at home.",
        details: ["We demonstrate cleaning, drying, reconnecting and storing the mask and tubing.", "Caregivers can practise the steps and ask questions in the session.", "Safety instructions are matched to the device and the patient's care plan."],
      },
      {
        id: "oxygen-equipment",
        title: "Oxygen equipment hire or purchase",
        image: "/services/subservices/oxygen-equipment.png",
        imageAlt: "Care specialist and caregiver checking oxygen tubing and a portable oxygen concentrator",
        summary: "Practical help choosing and using oxygen equipment that has been clinically prescribed.",
        details: ["Options may include a portable or home concentrator, depending on the requirement.", "We check tubing, power, mobility and the home environment with the caregiver.", "Hire, purchase, delivery and servicing details are confirmed before supply."],
      },
      {
        id: "equipment-supply-follow-up",
        title: "Equipment supply, leasing and follow-up",
        image: "/services/subservices/equipment-supply-follow-up.png",
        imageAlt: "Equipment technician checking a height-adjustable care bed in a patient's home",
        summary: "A coordinated route for the equipment people need at home, in a clinic or in a care facility.",
        details: ["We clarify the use case, space, accessories and delivery requirements.", "Leasing or purchase arrangements are explained before an order is confirmed.", "Follow-up helps check setup, safe use and the next servicing step."],
      },
    ],
    modalSummary: "Support starts with the prescription or clinical recommendation. The team can help check the equipment, fit the interface, demonstrate routine use and care, orient a caregiver and agree on the route for follow-up or troubleshooting.",
    modalPoints: [
      "For CPAP or bilevel therapy, bring the device, mask and prescription or sleep report when possible.",
      "Oxygen equipment is arranged against the clinical requirement, with user and caregiver safety education.",
      "Availability, accessories, hire terms and servicing are confirmed before a quote or booking.",
    ],
  },
  {
    id: "professional-training",
    number: "04",
    title: "Professional training",
    description: "Practical learning sessions for teams working with cardiopulmonary patients, assessments and equipment.",
    image: "/services/professional-training.png",
    imageAlt: "Healthcare professionals learning together around respiratory therapy equipment in a bright training room",
    subservices: [
      {
        id: "pulmonary-rehabilitation-training",
        title: "Pulmonary rehabilitation",
        image: "/services/subservices/pulmonary-rehabilitation-training.png",
        imageAlt: "Clinical educator demonstrating pulmonary rehabilitation exercises to a care team",
        summary: "Hands-on learning for teams supporting people through safe, progressive cardiopulmonary rehabilitation.",
        details: ["Sessions connect assessment, exercise prescription, pacing and review.", "Teams practise adapting activities for symptoms, function and setting.", "The format can be shaped around your service and available equipment."],
      },
      {
        id: "niv-training",
        title: "Non-invasive ventilation",
        image: "/services/subservices/niv-training.png",
        imageAlt: "Clinical educator demonstrating a non-invasive ventilation mask and circuit to healthcare staff",
        summary: "Practical orientation to masks, circuits and safe routine checks around non-invasive ventilation.",
        details: ["Training can cover interface choice, circuit checks and patient coaching.", "Staff work through common setup and comfort questions with the equipment.", "Clinical escalation and handover points are included in the session plan."],
      },
      {
        id: "respiratory-assessment-training",
        title: "Respiratory assessment",
        image: "/services/subservices/respiratory-assessment-training.png",
        imageAlt: "Educator demonstrating chest examination with a stethoscope while clinicians observe",
        summary: "A structured approach to observing, listening to and documenting respiratory findings.",
        details: ["The session can cover history, observation, work of breathing and chest examination.", "Learners practise a consistent sequence with feedback from the facilitator.", "Examples are adapted to the role and scope of the participating team."],
      },
      {
        id: "spirometry-abg-training",
        title: "Spirometry and arterial blood gas interpretation",
        image: "/services/subservices/spirometry-abg-training.png",
        imageAlt: "Clinicians practising spirometry while another clinician reviews a blood gas analyzer",
        summary: "Applied teaching that links test quality and interpretation to the clinical question.",
        details: ["Spirometry teaching can include coaching, repeatability and common quality issues.", "ABG teaching covers the key values and how they fit the clinical picture.", "The exact scope is agreed with the team before the workshop."],
      },
      {
        id: "facility-workshops",
        title: "Facility workshops for care teams",
        image: "/services/subservices/facility-workshops.png",
        imageAlt: "Clinical trainer leading a practical respiratory equipment workshop for a mixed care team",
        summary: "A focused workshop brought to the people and equipment used in your facility.",
        details: ["We can work with nurses, therapists, clinicians, technicians and support staff together.", "The agenda may include equipment checks, patient education and referral handover.", "Group size, duration, location and learning objectives are agreed in advance."],
      },
    ],
    modalSummary: "Training is built around the team’s roles, current experience and the equipment available for practice. Sessions can combine a short evidence-based explanation with demonstrations, supervised practice and a clear handover approach.",
    modalPoints: [
      "Possible topics include pulmonary rehabilitation, airway clearance, NIV or PAP equipment, spirometry and ABG interpretation.",
      "We confirm the facilitator, learning objectives, format, equipment, group size and duration before booking.",
      "Any accreditation or CPD status is stated only when it has been formally confirmed.",
    ],
  },
];

/** Which enquiry form topic each service opens on the contact page. */
export const serviceEnquiryTopic: Record<string, TopicId> = {
  "cardiopulmonary-physiotherapy": "appointment",
  "clinical-assessments": "appointment",
  "equipment-support": "hire",
  "professional-training": "training",
};

/** Short labels for the sticky section navigation. */
export const serviceShortTitle: Record<string, string> = {
  "cardiopulmonary-physiotherapy": "Physiotherapy",
  "clinical-assessments": "Assessments",
  "equipment-support": "Equipment",
  "professional-training": "Training",
};
