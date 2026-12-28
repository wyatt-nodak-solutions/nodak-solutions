"use client";

import { useState } from "react";

const messages = [
  {
    label: "Quote request",
    message:
      "Could you give us a price to clean the outside windows at our two West Fargo offices? We’d like both done by June 12. One building is two stories.",
    fields: [
      ["Job", "Exterior window cleaning"],
      ["Location", "Two West Fargo offices, one with two stories"],
      ["Timing", "By June 12"],
      [
        "Still needed",
        "Addresses, window counts and which office has two stories",
      ],
    ],
    reply:
      "Could you send the address and approximate window count for each office, and let us know which one has two stories? That will help us price both locations and check availability before June 12.",
  },
  {
    label: "Schedule change",
    message:
      "We’ve got a staff meeting Thursday morning. Could the crew come after 2 instead? This is for the Main Avenue office. The appointment on 13th Avenue is still fine.",
    fields: [
      ["Request", "Move Thursday’s morning visit"],
      ["Location", "Main Avenue office only"],
      ["Preferred time", "Thursday after 2 p.m."],
      ["Keep unchanged", "13th Avenue appointment"],
    ],
    reply:
      "Thanks for the heads-up. I’ll check whether the crew can visit Main Avenue after 2 p.m. Thursday and get back to you. We’ll keep the 13th Avenue visit as scheduled.",
  },
] as const;

export default function AutomationExample() {
  const [selected, setSelected] = useState(0);

  return (
    <div className="wrap inbox" id="inbox">
      <div className="kicker">Illustrative example</div>
      <h2>From an email to a job brief.</h2>
      <p>
        AI can pull job details from an email and draft a reply. Your team
        checks the details before anything is sent or booked.
      </p>
      <div className="tabs" role="group" aria-label="Sample customer messages">
        {messages.map(({ label }, index) => (
          <button
            type="button"
            key={label}
            aria-pressed={index === selected}
            aria-controls={`message-${index}`}
            onClick={() => setSelected(index)}
          >
            {label}
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        {messages.map(({ label, message, fields, reply }, index) => (
          <div
            key={label}
            className="scenario"
            id={`message-${index}`}
            hidden={index !== selected}
          >
            <div className="incoming">
              <h3>Customer email</h3>
              <blockquote>“{message}”</blockquote>
            </div>
            <div className="brief">
              <h3>Details for the team</h3>
              <dl>
                {fields.map(([term, value]) => (
                  <div key={term}>
                    <dt>{term}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <h3>Draft reply for review</h3>
              <p>{reply}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
