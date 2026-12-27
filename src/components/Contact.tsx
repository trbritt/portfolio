import { useState, type FormEvent } from "react";
import { elsewhere, mail, person } from "@/content";
import { closeOnBackdrop, openDialog } from "@/lib/dialog";

const FIELDS = ["name", "email", "message"] as const;
type Field = (typeof FIELDS)[number];
type Errors = Partial<Record<Field, string>>;
type Status = { kind: "idle" | "sending" | "sent" | "failed"; text: string };

const ENDPOINT = "https://api.emailjs.com/api/v1.0/email/send";

function check(values: Record<Field, string>): Errors {
  const errors: Errors = {};
  if (!values.name) errors.name = "Enter your name.";
  if (!values.email) errors.email = "Enter your email address.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "Enter a valid email address.";
  if (!values.message) errors.message = "Enter a message.";
  return errors;
}

/** 05. The address, the form, and where else to find me. */
export function Contact() {
  return (
    <div className="contact">
      <p>
        <a className="display-2 mail keyed" href={`mailto:${person.email}`}>
          {person.email}
        </a>
      </p>
      <div className="contact-ways">
        <button className="btn btn-primary" type="button" aria-haspopup="dialog" onClick={() => openDialog("write")}>
          Write to me
        </button>
        <ul className="elsewhere" aria-label="Elsewhere">
          {elsewhere.map(([name, href]) => (
            <li key={name}>
              <a className="link link-block" href={href} target="_blank" rel="noopener noreferrer me">
                {name} <span aria-hidden="true">{"\u2197"}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** The contact form dialog. Validation errors show beside their fields and the send result shows under the button. */
export function WriteDialog() {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle", text: "" });

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const values = { name: "", email: "", message: "" };
    for (const field of FIELDS) values[field] = String(data.get(field) ?? "").trim();

    const found = check(values);
    setErrors(found);
    const first = FIELDS.find((field) => found[field]);
    if (first) {
      setStatus({ kind: "idle", text: "" });
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus({ kind: "sending", text: "Sending." });
    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service_id: mail.service,
          template_id: mail.template,
          user_id: mail.key,
          template_params: { from_name: values.name, to_name: mail.toName, from_email: values.email, to_email: mail.toEmail, message: values.message },
        }),
      });
      if (!response.ok) throw new Error(`Mail service returned ${response.status}.`);
      form.reset();
      setStatus({ kind: "sent", text: "Sent. I will reply by email." });
    } catch {
      setStatus({ kind: "failed", text: `Sending failed. Try again, or email ${person.email}.` });
    }
  }

  const describe = (field: Field) => (errors[field] ? { "aria-invalid": true, "aria-describedby": `err-${field}` } : {});
  const error = (field: Field) =>
    errors[field] ? (
      <span className="field-error" id={`err-${field}`}>
        {errors[field]}
      </span>
    ) : null;

  return (
    <dialog className="dialog sheet dialog-narrow" id="write" aria-labelledby="write-title" onClick={closeOnBackdrop}>
      <header className="dialog-head">
        <h2 className="strong" id="write-title">
          Write to me
        </h2>
        <form method="dialog">
          <button className="btn-quiet" type="submit">
            Close
          </button>
        </form>
      </header>
      <form className="dialog-body" noValidate onSubmit={submit}>
        <label className="field">
          <span className="label">Name</span>
          <input name="name" autoComplete="name" required {...describe("name")} />
          {error("name")}
        </label>
        <label className="field">
          <span className="label">Email</span>
          <input name="email" type="email" autoComplete="email" inputMode="email" required {...describe("email")} />
          {error("email")}
        </label>
        <label className="field">
          <span className="label">Message</span>
          <textarea name="message" required {...describe("message")} />
          {error("message")}
        </label>
        <p className="dialog-foot">
          <button className="btn btn-primary" type="submit" disabled={status.kind === "sending"}>
            Send
          </button>
          <span className={status.kind === "failed" ? "small field-error" : "small muted"} role="status">
            {status.text}
          </span>
        </p>
      </form>
    </dialog>
  );
}
