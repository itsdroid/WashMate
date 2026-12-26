import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppData } from "@/components/dashboard/AppData";
import { Field } from "@/components/dashboard/Field";
import { PageHeader } from "@/components/dashboard/PageHeader";
import { logoutUser, updateCurrentUser } from "../services/api.js";

const upiIdPattern = /^[A-Za-z0-9._-]+@[A-Za-z0-9.-]+$/;

export function SettingsPage() {
  const { shop, setShop, user } = useAppData();
  const navigate = useNavigate();
  const [draft, setDraft] = useState({
    ...shop,
    upiDisplayName: shop.upiDisplayName || shop.name || "",
    upiPaymentsEnabled: shop.upiPaymentsEnabled ?? Boolean(shop.upiId),
  });
  const [tried, setTried] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const nameError = draft.name.trim() ? "" : "Enter your shop's name.";
  const ownerError = draft.owner.trim() ? "" : "Enter the owner's name.";
  const upiIdError = draft.upiId.trim() && !upiIdPattern.test(draft.upiId.trim())
    ? "Enter a valid UPI ID, such as name@bank."
    : draft.upiPaymentsEnabled && !draft.upiId.trim()
      ? "Enter a UPI ID before enabling payments."
      : "";
  const upiNameError = draft.upiPaymentsEnabled && !draft.upiDisplayName.trim()
    ? "Enter the name customers should see when paying."
    : "";

  async function save(event) {
    event.preventDefault();
    setTried(true);
    setSaved(false);
    setError("");

    if (nameError || ownerError || upiIdError || upiNameError) return;

    setSaving(true);
    try {
      const user = await updateCurrentUser({
        name: draft.owner.trim(),
        shopName: draft.name.trim(),
        phone: draft.phone.trim(),
        upiId: draft.upiId.trim(),
        upiDisplayName: draft.upiDisplayName.trim(),
        upiPaymentsEnabled: draft.upiPaymentsEnabled,
        address: draft.address.trim(),
        openingHours: draft.hours.trim(),
        notifyReady: draft.notifyReady,
        dailySummary: draft.dailySummary,
      });

      setShop({
        ...draft,
        name: user.shopName || "",
        owner: user.name,
        phone: user.phone || "",
        upiId: user.upiId || "",
        upiDisplayName: user.upiDisplayName || user.shopName || "",
        upiPaymentsEnabled: user.upiPaymentsEnabled ?? Boolean(user.upiId),
        address: user.address || "",
        hours: user.openingHours || "",
      });
      setSaved(true);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  function signOut() {
    logoutUser();
    navigate("/login", { replace: true });
  }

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
            label="Shop phone"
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

        {user.role === "owner" ? (
          <section className="flex flex-col gap-4 rounded-[2rem] bg-card p-5 sm:p-6">
            <div>
              <h2 className="text-lg font-bold">Payment settings</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Show an invoice-specific UPI QR with the exact amount due.
              </p>
            </div>
            <label className="flex items-center justify-between gap-4 rounded-2xl bg-muted p-4">
              <span>
                <span className="block font-bold">Enable UPI payments on invoices</span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  Invoice status still needs to be updated after payment.
                </span>
              </span>
              <input
                type="checkbox"
                checked={draft.upiPaymentsEnabled}
                onChange={(event) =>
                  setDraft({ ...draft, upiPaymentsEnabled: event.target.checked })
                }
                className="relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full bg-border transition-colors checked:bg-primary before:absolute before:top-1 before:left-1 before:size-5 before:rounded-full before:bg-card before:transition-transform checked:before:translate-x-5"
              />
            </label>
            <Field
              label="UPI ID (VPA)"
              name="upi-id"
              value={draft.upiId}
              onChange={(event) =>
                setDraft({ ...draft, upiId: event.target.value })
              }
              autoComplete="off"
              placeholder="yourname@bank"
              maxLength={100}
              error={tried && upiIdError}
            />
            <Field
              label="UPI payee display name"
              name="upi-display-name"
              value={draft.upiDisplayName}
              onChange={(event) =>
                setDraft({ ...draft, upiDisplayName: event.target.value })
              }
              autoComplete="organization"
              maxLength={70}
              error={tried && upiNameError}
            />
          </section>
        ) : null}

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

      {error ? (
        <p role="alert" className="text-sm font-semibold text-destructive">
          {error}
        </p>
      ) : null}
      {saved ? (
        <p role="status" className="text-sm font-semibold text-muted-foreground">
          Settings saved.
        </p>
      ) : null}
      <button
        type="submit"
        disabled={saving}
        className="h-12 w-full rounded-full bg-primary px-8 text-[15px] font-bold text-primary-foreground transition-transform active:scale-95 disabled:opacity-60 sm:w-auto sm:self-start"
      >
        {saving ? "Saving..." : "Save changes"}
      </button>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] bg-card p-5 sm:p-6">
        <div>
          <h2 className="text-lg font-bold">Account</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Sign out of your WashMate account on this device.
          </p>
        </div>
        <button
          type="button"
          onClick={signOut}
          className="h-11 rounded-full border border-border px-6 text-sm font-bold transition-colors hover:bg-muted"
        >
          Log out
        </button>
      </section>
    </form>
  );
}
