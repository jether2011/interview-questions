/* Guided visual lesson metadata for JInterview Lab. */
window.VISUAL_LESSONS={
  "food-delivery-system-design":{
    thesis:"A food-delivery marketplace is not one synchronous order workflow. It is a three-sided system that separates customer-facing order correctness from asynchronous restaurant acceptance, payment settlement, dispatch optimization, courier tracking, and notification fan-out.",
    appliesTo:["three-sided marketplaces","geo discovery","order state machines","event-driven dispatch","real-time tracking","payments and refunds"],
    media:{src:"assets/media/food-delivery-visual-lesson.mp4",poster:"assets/media/food-delivery-visual-lesson-poster.jpg",caption:"A 12-second branded motion recap generated with the isolated Remotion pilot. Use it after the interactive step-through, not as a substitute for active recall."},
    canonicalSections:["Domain Model and Order State Machine","End-to-End Ordering Architecture","Restaurant Search, Home Feed, and Availability","Dispatch, Courier Assignment, and ETA","Real-Time Tracking and Notifications","Payments, Payouts, Refunds, and Idempotency","Scaling, Reliability, and Observability"],
    steps:[
      {
        id:"marketplace-boundary",
        title:"Bound the three-sided marketplace",
        focus:"customer",
        duration:6,
        explanation:"Start by separating customer demand, restaurant supply, and courier logistics. They share order state but have different latency, consistency, and availability requirements. This prevents the common mistake of designing one monolithic synchronous flow.",
        interviewPrompt:"Which workflow is in scope: discovery, checkout, dispatch, tracking, or the full lifecycle?",
        seniorNuance:"The boundary is organizational as well as technical: customer truth, restaurant truth, courier truth, and payment truth do not change at the same time.",
        productionCheck:"Instrument funnel conversion, order-state correctness, restaurant acceptance latency, courier utilization, and delivery completion separately."
      },
      {
        id:"discovery-read-path",
        title:"Optimize discovery as a read path",
        focus:"geoindex",
        duration:6,
        explanation:"Home feed and restaurant search are read-heavy, geo-aware, availability-sensitive problems. Use geospatial indexing for candidate supply, search indexes for lexical or semantic retrieval, and catalog projections for menu and availability data.",
        interviewPrompt:"Why should discovery reads be separated from order writes?",
        seniorNuance:"Freshness matters more than perfect consistency in discovery, but availability must be fresh enough to avoid sending users to restaurants that cannot accept orders.",
        productionCheck:"Measure feed latency, geo candidate recall, availability staleness, zero-result rate, and cache hit ratio."
      },
      {
        id:"order-write-boundary",
        title:"Make the order service own state transitions",
        focus:"orderapi",
        duration:7,
        explanation:"Checkout and order placement need a canonical state machine. The order service validates idempotency, persists the authoritative order state, and emits events for downstream acceptance, payment, dispatch, and notification workflows.",
        interviewPrompt:"Where is the authoritative order state, and how do clients retry safely?",
        seniorNuance:"A synchronous order API can confirm receipt without pretending that restaurant acceptance, payment capture, and courier assignment are already complete.",
        productionCheck:"Measure duplicate submissions, invalid transition attempts, write latency, acceptance latency, cancellation rate, and state-machine audit completeness."
      },
      {
        id:"money-truth",
        title:"Treat money as an auditable ledger boundary",
        focus:"ledger",
        duration:6,
        explanation:"Payment authorization, capture, refund, payout, and cancellation should produce auditable financial facts. Provider interactions can fail or repeat, so the ledger and idempotency keys are more important than a simple synchronous payment call.",
        interviewPrompt:"What happens if payment authorization succeeds but capture or order confirmation fails?",
        seniorNuance:"The payment service orchestrates provider calls, but the ledger is the durable evidence needed for reconciliation, refunds, payouts, and customer support.",
        productionCheck:"Measure authorization failures, capture mismatches, refund latency, reconciliation exceptions, duplicate provider operations, and payout accuracy."
      },
      {
        id:"async-handoff",
        title:"Use events to decouple acceptance and downstream work",
        focus:"bus",
        duration:6,
        explanation:"After the order write boundary, restaurant acceptance, payment orchestration, projections, notifications, and dispatch triggers can proceed asynchronously. The event bus isolates downstream latency spikes from customer-facing checkout.",
        interviewPrompt:"Which parts must be synchronous, and which parts only need timely eventual consistency?",
        seniorNuance:"Events do not remove correctness requirements; they move them into delivery semantics, ordering, idempotent consumers, replay, and schema evolution.",
        productionCheck:"Measure consumer lag, dead-letter rate, duplicate processing, replay time, projection freshness, and end-to-end event latency."
      },
      {
        id:"dispatch-optimization",
        title:"Dispatch is a constraint optimization problem",
        focus:"dispatch",
        duration:7,
        explanation:"Courier assignment balances preparation time, travel time, courier position, batching opportunities, fairness, utilization, and delivery promises. Nearest-courier-first is simple but often globally inefficient.",
        interviewPrompt:"Why not always assign the nearest available courier?",
        seniorNuance:"A locally optimal assignment can increase total lateness, create poor batching, strand couriers, or amplify restaurant preparation delays.",
        productionCheck:"Measure assignment latency, batching efficiency, courier idle time, lateness distribution, reassignment rate, and delivery promise accuracy."
      },
      {
        id:"tracking-eta-loop",
        title:"Close the loop with tracking and ETA feedback",
        focus:"tracking",
        duration:6,
        explanation:"Courier location updates feed customer tracking, operational visibility, and ETA recalculation. ETA is not a one-time estimate; it is a continuously corrected prediction based on restaurant preparation and courier movement.",
        interviewPrompt:"How often should ETA change, and how do you avoid noisy customer-facing updates?",
        seniorNuance:"High-frequency tracking improves operational truth but requires throttling, smoothing, privacy controls, and careful fan-out to avoid noisy user experiences.",
        productionCheck:"Measure location freshness, ETA error, update fan-out cost, notification latency, battery impact, and tracking outage behavior."
      },
      {
        id:"operational-feedback",
        title:"Operate the marketplace as a measurable system",
        focus:"observability",
        duration:5,
        explanation:"A marketplace design is incomplete without operational feedback. Funnel metrics, order-state audits, event lag, payment reconciliation, courier utilization, restaurant acceptance, and delivery completion expose whether the architecture is behaving as designed.",
        interviewPrompt:"Which metrics prove that the design is correct in production rather than only plausible on the whiteboard?",
        seniorNuance:"The most senior answer connects technical telemetry to marketplace outcomes: conversion, acceptance, lateness, cancellation, refund cost, courier utilization, and customer trust.",
        productionCheck:"Define SLOs for checkout, discovery, tracking, and notification; pair them with business metrics and alerting that isolates the failing boundary."
      }
    ],
    tradeoffs:[
      ["Synchronous order receipt","Simple client contract and immediate validation","Does not mean acceptance, capture, or assignment are complete"],
      ["Asynchronous event handoff","Protects checkout and scales downstream work independently","Requires idempotency, ordering, replay, and lag monitoring"],
      ["Geo/read projections","Fast home feed and search under high read volume","Introduces freshness and projection-consistency risk"],
      ["Batching-aware dispatch","Better utilization and fewer late deliveries","More optimization complexity and harder explanation/debugging"],
      ["Auditable payment ledger","Reliable reconciliation, refunds, payouts, and support evidence","Requires careful event modeling and operational reconciliation"]
    ],
    failureModes:[
      "Duplicate customer checkout after retry or timeout",
      "Restaurant accepts too late or never responds",
      "Payment authorization succeeds but capture or confirmation fails",
      "Courier assignment arrives before preparation time is known",
      "Tracking updates stop while the order continues moving",
      "Notification fan-out amplifies noisy or stale ETA changes",
      "Projections serve stale availability and send demand to closed supply"
    ]
  }
};
