import { useState } from "react";
import { useAppData } from "@/components/dashboard/AppData";
import { Field } from "@/components/dashboard/Field";
import { PageHeader } from "@/components/dashboard/PageHeader";
export function SettingsPage() {
  const { shop, setShop } = useAppData();
  const [draft, setDraft] = useState(shop);
  const [tried, setTried] = useState(false);
  const [saved, setSaved] = useState(false);
  const nameError = draft.name.trim() ? "" : "Enter your shop's name.";
  const ownerError = draft.owner.trim() ? "" : "Enter the owner's name.";
  const save = (event) => {
    event.preventDefault();
    setTried(true);
    if (nameError || ownerError) return;
    setShop({ ...draft, name: draft.name.trim(), owner: draft.owner.trim() });
    setSaved(true);
  };
  const toggles = [
    {
      key: "notifyReady",
      title: "Order ready alerts",
      note: "Message customers when their order is ready for pickup.",
    },
    {
      key: "dailySummary",
      title: "Daily summary",
      note: "Get the day's orders and revenue every evening.",
    },
  ];
  return (
    <form onSubmit={save} noValidate className="flex flex-col gap-5 lg:gap-6">
      <PageHeader
        title="Settings"
        description="Your shop details and preferences."
      />

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <section className="flex flex-col gap-4 rounded-[2rem] bg-card p-5 sm:p-6">
          <h2 className="text-lg font-bold">Shop profile</h2>
          <Field
            label="Shop name"
            name="shop-name"
            value={draft.name}
            onChange={(event) =>
              setDraft({ ...draft, name: event.target.value })
            }
            error={tried && nameError}
          />
          <Field
            label="Owner name"
            name="owner"
            value={draft.owner}
            onChange={(event) =>
              setDraft({ ...draft, owner: event.target.value })
            }
            error={tried && ownerError}
          />
          <Field
            label="Phone"
            name="shop-phone"
            type="tel"
            value={draft.phone}
            onChange={(event) =>
              setDraft({ ...draft, phone: event.target.value })
            }
          />
          <Field
            label="Address"
            name="address"
            value={draft.address}
            onChange={(event) =>
              setDraft({ ...draft, address: event.target.value })
            }
          />
          <Field
            label="Opening hours"
            name="hours"
            value={draft.hours}
            onChange={(event) =>
              setDraft({ ...draft, hours: event.target.value })
            }
          />
        </section>

        <section className="rounded-[2rem] bg-card p-5 sm:p-6">
          <h2 className="text-lg font-bold">Notifications</h2>
          <ul className="mt-2 divide-y divide-border">
            {toggles.map(({ key, title, note }) => (
              <li
                key={key}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4"
              >
                <div className="min-w-0">
                  <p id={`${key}-label`} className="font-bold">
                    {title}
                  </p>
                  <p className="text-sm text-muted-foreground">{note}</p>
                </div>
                <input
                  type="checkbox"
                  aria-labelledby={`${key}-label`}
                  checked={draft[key]}
                  onChange={(event) =>
                    setDraft({ ...draft, [key]: event.target.checked })
                  }
                  className="relative h-7 w-12 cursor-pointer appearance-none rounded-full bg-border transition-colors checked:bg-primary before:absolute before:top-1 before:left-1 before:size-5 before:rounded-full before:bg-card before:transition-transform checked:before:translate-x-5"
                />
              </li>
            ))}
          </ul>
        </section>
      </div>

      {saved ? (
        <p
          role="status"
          className="text-sm font-semibold text-muted-foreground"
        >
          Settings saved.
        </p>
      ) : null}
      <button
        type="submit"
        className="h-12 w-full rounded-full bg-primary px-8 text-[15px] font-bold text-primary-foreground transition-transform active:scale-95 sm:w-auto sm:self-start"
      >
        Save changes
      </button>
    </form>
  );
}
