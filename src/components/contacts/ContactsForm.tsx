import React, { useEffect, useRef, useState } from "react";
import type { Ui } from "../../i18n";
import { splitFullName } from "../../utils/NameSplitter";

const FIELDS = ["fullname", "email", "phone", "company", "jobtitle"] as const;
type Field = (typeof FIELDS)[number];
type FormData = Record<Field, string>;
type FormErrors = Partial<Record<Field, string>>;

const EMPTY: FormData = {
  fullname: "",
  email: "",
  phone: "",
  company: "",
  jobtitle: "",
};

const CONTACT_ENDPOINT = "https://createcontact-jszmmxveuq-uc.a.run.app";

interface Props {
  callAction: string;
  t: Ui["form"];
}

function validate(data: FormData, t: Ui["form"]): FormErrors {
  const errors: FormErrors = {};

  if (!data.fullname.trim()) errors.fullname = t.fullnameMissing;

  if (!data.email) errors.email = t.emailMissing;
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
    errors.email = t.emailInvalid;

  if (!data.phone) errors.phone = t.phoneMissing;
  else if (!/^[67]\d{7}$/.test(data.phone))
    errors.phone = t.phoneInvalid;

  if (!data.company.trim()) errors.company = t.companyMissing;

  return errors;
}

export default function ContactsForm({ callAction, t }: Props) {
  const [formData, setFormData] = useState<FormData>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.name as Field;
    // Al pegar "+591 712-34567" quedan solo los 8 dígitos locales
    const value =
      name === "phone"
        ? e.target.value
            .replace(/\D/g, "")
            .replace(/^591(?=\d{8})/, "")
            .slice(0, 8)
        : e.target.value;

    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "loading") return;

    const found = validate(formData, t);
    setErrors(found);
    const firstInvalid = FIELDS.find((field) => found[field]);
    if (firstInvalid) {
      formRef.current
        ?.querySelector<HTMLInputElement>(`[name="${firstInvalid}"]`)
        ?.focus();
      return;
    }

    setStatus("loading");

    const { firstNames, lastNames } = splitFullName(formData.fullname);
    const contact = {
      firstname: firstNames,
      lastname: lastNames,
      email: formData.email,
      company: formData.company,
      jobtitle: formData.jobtitle.trim() || "No especificado",
    };

    try {
      const { saveContact } = await import("../../firebase/firestore");
      await saveContact({ ...contact, phone: `+591 ${formData.phone}` });

      const res = await fetch(CONTACT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...contact, phone: `+591${formData.phone}` }),
      });
      if (!res.ok) throw new Error("Error al registrar");

      setStatus("success");
      setFormData(EMPTY);
    } catch (error) {
      console.error("Error al guardar contacto:", error);
      setStatus("error");
    }
  };

  const field = (
    name: Field,
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement>,
    prefix?: string,
  ) => (
    <div>
      <label
        htmlFor={`contact-${name}`}
        className="mb-1.5 block text-sm font-medium text-muted"
      >
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 flex w-16 items-center justify-center border-r border-border-strong text-muted"
          >
            {prefix}
          </span>
        )}
        <input
          {...props}
          id={`contact-${name}`}
          name={name}
          value={formData[name]}
          onChange={handleChange}
          aria-invalid={errors[name] ? true : undefined}
          aria-describedby={errors[name] ? `contact-${name}-error` : undefined}
          className={`field ${prefix ? "!pl-19" : ""}`}
        />
      </div>
      {errors[name] && (
        <p
          id={`contact-${name}-error`}
          className="mt-1.5 text-sm text-danger-light"
        >
          {errors[name]}
        </p>
      )}
    </div>
  );

  const panel =
    "w-full rounded-panel border border-border-strong bg-surface p-5 md:p-7";

  if (status === "success") {
    return (
      <div className={panel}>
        <h3
          ref={successRef}
          tabIndex={-1}
          className="text-xl font-semibold outline-none"
        >
          {t.sentTitle}
        </h3>
        <p className="mt-2 leading-relaxed text-muted">
          {t.sentText}
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="btn btn-secondary mt-6"
        >
          {t.sendAnother}
        </button>
      </div>
    );
  }

  return (
    // method="post" evita que los datos acaben en la URL si se envía antes de hidratar
    <form
      ref={formRef}
      method="post"
      noValidate
      onSubmit={handleSubmit}
      className={`${panel} flex flex-col gap-4`}
    >
      {field("fullname", t.fullname, {
        type: "text",
        autoComplete: "name",
        placeholder: t.fullnameHint,
      })}
      {field("email", t.email, {
        type: "email",
        autoComplete: "email",
        spellCheck: false,
        placeholder: t.emailHint,
      })}
      {field(
        "phone",
        t.phone,
        {
          type: "tel",
          inputMode: "numeric",
          autoComplete: "tel-national",
          placeholder: "71234567",
        },
        "+591",
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {field("company", t.company, {
          type: "text",
          autoComplete: "organization",
          placeholder: t.companyHint,
        })}
        {field("jobtitle", t.jobtitle, {
          type: "text",
          autoComplete: "organization-title",
          placeholder: t.jobtitleHint,
        })}
      </div>

      <div aria-live="polite">
        {status === "error" && (
          <p className="rounded-control bg-danger-soft p-3 text-sm text-danger-light">
            {t.failed}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className="btn btn-primary w-full"
      >
        {status === "loading" ? t.sending : callAction}
      </button>
    </form>
  );
}
