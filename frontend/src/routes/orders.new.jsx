import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Minus, Plus, X } from "lucide-react";
import { useState } from "react";
import { useAppData } from "@/components/dashboard/AppData";
import { Field } from "@/components/dashboard/Field";
import {
  createCustomer,
  getCustomers,
  updateCustomer,
} from "../services/api.js";
import {
  formatRupees,
  garments,
  serviceGroups,
  services,
} from "@/components/dashboard/data";

function getItemTotal(item) {
  if (item.pricingType === "perKg") {
    return Number(item.totalWeight || 0) * item.price;
  }

  if (Array.isArray(item.garments)) {
    return item.garments.reduce(
      (count, garment) => count + garment.quantity,
      0,
    ) * item.price;
  }

  return item.quantity * item.price;
}

function getGarmentCount(item) {
  if (typeof item.totalGarmentCount === "number") {
    return item.totalGarmentCount;
  }

  return item.quantity || 0;
}

export function NewOrder() {
  const { addOrder, user } = useAppData();
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [garmentQuantities, setGarmentQuantities] = useState({});
  const [priceByWeight, setPriceByWeight] = useState(false);
  const [totalWeight, setTotalWeight] = useState("");
  const [selectionError, setSelectionError] = useState("");
  const [customer, setCustomer] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const total = items.reduce((sum, item) => sum + getItemTotal(item), 0);
  const nameError = customer.trim() ? "" : "Enter the customer's name.";
  const phoneError = /^\d{10}$/.test(phone.replace(/\s/g, ""))
    ? ""
    : "Enter a 10-digit phone number.";
  const itemsError = items.length > 0 ? "" : "Add at least one garment.";
  const invalidWeight = items.some(
    (item) =>
      item.pricingType === "perKg" &&
      (!Number.isFinite(Number(item.totalWeight)) || Number(item.totalWeight) <= 0),
  );

  function openGarmentPicker(service) {
    setSelectedService(service);
    const existingItem = items.find((item) => item.service === service.name);
    const currentQuantities = {};

    if (existingItem?.garments) {
      for (const garment of existingItem.garments) {
        currentQuantities[garment.garment] = garment.quantity;
      }
    }

    setGarmentQuantities(currentQuantities);
    setPriceByWeight(existingItem?.pricingType === "perKg");
    setTotalWeight(existingItem?.totalWeight ? String(existingItem.totalWeight) : "");
    setSelectionError("");
  }

  function changeGarmentQuantity(garment, change) {
    setGarmentQuantities((current) => ({
      ...current,
      [garment]: Math.max(0, (current[garment] || 0) + change),
    }));
  }

  function addSelectedGarments() {
    const selectedGarments = garments.filter(
      (garment) => (garmentQuantities[garment] || 0) > 0,
    );

    if (selectedGarments.length === 0) {
      setSelectionError("Choose at least one garment.");
      return;
    }

    const collectedWeight = Number(totalWeight);
    if (
      priceByWeight &&
      (!Number.isFinite(collectedWeight) || collectedWeight <= 0)
    ) {
      setSelectionError("Enter a total collected weight greater than 0 kg.");
      return;
    }

    const selectedCount = selectedGarments.reduce(
      (count, garment) => count + garmentQuantities[garment],
      0,
    );
    const orderItem = {
      service: selectedService.name,
      garments: selectedGarments.map((garment) => ({
        garment,
        quantity: garmentQuantities[garment],
      })),
      totalGarmentCount: selectedCount,
      pricingType: priceByWeight ? "perKg" : "perItem",
      totalWeight: priceByWeight ? collectedWeight : undefined,
      unit: priceByWeight ? "kg" : "piece",
      price: selectedService.price,
      total: priceByWeight
        ? collectedWeight * selectedService.price
        : selectedCount * selectedService.price,
    };

    setItems((currentItems) => [
      ...currentItems.filter((item) => item.service !== selectedService.name),
      orderItem,
    ]);

    setSelectedService(null);
  }

  function changeGroupGarmentQuantity(itemIndex, garmentName, change) {
    setItems((currentItems) =>
      currentItems.map((item, index) => {
        if (index !== itemIndex) return item;

        const nextGarments = item.garments.map((garment) =>
          garment.garment === garmentName
            ? { ...garment, quantity: Math.max(1, garment.quantity + change) }
            : garment,
        );

        return {
          ...item,
          garments: nextGarments,
          totalGarmentCount: nextGarments.reduce(
            (count, garment) => count + garment.quantity,
            0,
          ),
        };
      }),
    );
  }

  function removeGroupGarment(itemIndex, garmentName) {
    setItems((currentItems) => {
      const nextItems = currentItems.map((item, index) => {
        if (index !== itemIndex) return item;

        const nextGarments = item.garments.filter(
          (garment) => garment.garment !== garmentName,
        );

        return {
          ...item,
          garments: nextGarments,
          totalGarmentCount: nextGarments.reduce(
            (count, garment) => count + garment.quantity,
            0,
          ),
        };
      });

      return nextItems.filter((item) => item.garments.length > 0);
    });
  }

  function updateGroupWeight(index, value) {
    setItems((currentItems) =>
      currentItems.map((item, itemIndex) => {
        if (itemIndex !== index) return item;

        return { ...item, totalWeight: value === "" ? "" : Number(value) };
      }),
    );
  }

  const submit = async (event) => {
    event.preventDefault();
    setTried(true);
    if (nameError || phoneError || !items.length || invalidWeight) return;

    const serviceNames = [...new Set(items.map((item) => item.service))];
    const service = serviceNames.length > 1
      ? `${serviceNames[0]} +${serviceNames.length - 1} more`
      : serviceNames[0];
    const cleanPhone = phone.replace(/\D/g, "");

    setSaving(true);
    setSaveError("");

    try {
      const customers = await getCustomers();
      let savedCustomer = customers.find(
        (saved) => saved.phone.replace(/\D/g, "") === cleanPhone,
      );

      if (savedCustomer && user.role === "owner") {
        savedCustomer = await updateCustomer(savedCustomer._id, {
          name: customer.trim(),
          phone: cleanPhone,
        });
      } else if (!savedCustomer) {
        savedCustomer = await createCustomer({
          name: customer.trim(),
          phone: cleanPhone,
        });
      }

      await addOrder({
        customerId: savedCustomer._id,
        customer: customer.trim(),
        phone: cleanPhone,
        service,
        items,
        amount: total,
        notes,
      });
      navigate("/dashboard/orders");
    } catch (error) {
      setSaveError(
        error.response?.data?.message || "Could not create the order.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-5 lg:gap-6">
      <div className="flex items-center gap-3">
        <Link
          to="/dashboard/orders"
          aria-label="Back to orders"
          className="grid size-12 shrink-0 place-items-center rounded-full bg-card"
        >
          <ArrowLeft className="size-5" strokeWidth={2} />
        </Link>
        <div className="min-w-0">
          <h1 className="text-3xl leading-none font-bold tracking-tight lg:text-4xl">
            New order
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground sm:text-[15px]">
            Select a service, add garments, then enter the customer.
          </p>
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
        <div className="flex min-w-0 flex-col gap-6">
          {serviceGroups.map((group) => (
            <section key={group} aria-label={group}>
              <h2 className="inline-flex h-9 items-center rounded-full bg-ink px-4 text-sm font-bold text-ink-foreground">
                {group}
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-3 xl:grid-cols-3">
                {services
                  .filter((service) => service.group === group)
                  .map((service, index) => {
                    const selectedCount = items
                      .filter((item) => item.service === service.name)
                      .reduce((sum, item) => sum + item.quantity, 0);

                    return (
                      <ServiceCard
                        key={service.key}
                        service={service}
                        selectedCount={selectedCount}
                        tinted={index % 2 === 1}
                        onSelect={() => openGarmentPicker(service)}
                      />
                    );
                  })}
              </div>
            </section>
          ))}
        </div>

        <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-0">
          <section className="flex flex-col gap-4 rounded-[2rem] bg-card p-5">
            <h2 className="text-lg font-bold">Customer</h2>
            <Field
              label="Name"
              name="customer"
              autoComplete="off"
              placeholder="Priya Sharma"
              value={customer}
              onChange={(event) => setCustomer(event.target.value)}
              error={tried && nameError}
            />
            <Field
              label="Phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="off"
              placeholder="98765 43210"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              error={tried && phoneError}
            />
            <Field
              label="Notes (optional)"
              name="notes"
              placeholder="Starch on shirts, delicate saree…"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
            />
          </section>

          <section className="rounded-[2rem] bg-ink p-5 text-ink-foreground">
            <h2 className="text-lg font-bold">Order summary</h2>
            {items.length === 0 ? (
              <p className="mt-3 text-sm text-ink-muted-foreground">
                No garments added yet. Choose a service to begin.
              </p>
            ) : (
              <ul className="mt-3 flex flex-col gap-3">
                {items.map((item, index) => (
                  <li
                    key={`${item.garment}-${item.service}`}
                    className="rounded-2xl bg-white/10 p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">
                          {item.quantity} {item.garment}{item.quantity === 1 ? "" : "s"}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-muted-foreground">
                          {item.service}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.garment} under ${item.service}`}
                        onClick={() => setItems((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                        className="grid size-8 shrink-0 place-items-center rounded-full text-ink-muted-foreground hover:bg-white/10 hover:text-ink-foreground"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex h-8 items-center rounded-full bg-ink">
                        <button
                          type="button"
                          aria-label={`Remove one ${item.garment}`}
                          onClick={() => updateItem(index, "quantity", item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="grid size-8 place-items-center rounded-full disabled:opacity-40"
                        >
                          <Minus className="size-3.5" />
                        </button>
                        <span className="min-w-5 text-center text-xs font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Add one ${item.garment}`}
                          onClick={() => updateItem(index, "quantity", item.quantity + 1)}
                          className="grid size-8 place-items-center rounded-full"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                      {item.pricingType === "perKg" ? (
                        <label className="flex items-center gap-1.5 text-xs text-ink-muted-foreground">
                          Weight
                          <input
                            aria-label={`Weight for ${item.garment} under ${item.service}`}
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={item.weight}
                            onChange={(event) => updateItem(index, "weight", event.target.value)}
                            className="h-8 w-20 rounded-lg bg-ink px-2 text-right text-ink-foreground outline-none"
                          />
                          kg
                        </label>
                      ) : null}
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                      <span className="text-ink-muted-foreground">
                        {item.pricingType === "perKg"
                          ? `${item.weight || 0} kg × ${formatRupees(item.price)}/kg`
                          : `${formatRupees(item.price)} per piece`}
                      </span>
                      <span className="font-bold">{formatRupees(getItemTotal(item))}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex items-baseline justify-between border-t border-ink-muted pt-4">
              <span className="font-semibold">Total</span>
              <span
                className="text-3xl font-extrabold tracking-tight"
                data-testid="order-total"
              >
                {formatRupees(total)}
              </span>
            </div>
            {tried && itemsError ? (
              <p role="alert" className="mt-3 text-sm font-semibold text-primary">
                {itemsError}
              </p>
            ) : null}
            {tried && invalidWeight ? (
              <p role="alert" className="mt-3 text-sm font-semibold text-primary">
                Enter a weight greater than 0 kg for each per-kg item.
              </p>
            ) : null}
            {saveError ? (
              <p role="alert" className="mt-3 text-sm font-semibold text-primary">
                {saveError}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={saving}
              className="mt-4 h-12 w-full rounded-full bg-primary text-[15px] font-bold text-primary-foreground transition-transform active:scale-95 disabled:opacity-60"
            >
              {saving ? "Saving..." : "Create order"}
            </button>
          </section>
        </div>
      </div>

      {selectedService ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedService(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="garment-picker-title"
            className="flex max-h-[92vh] w-full max-w-xl flex-col rounded-t-[2rem] bg-card p-5 shadow-2xl sm:rounded-[2rem] sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="garment-picker-title" className="text-xl font-bold">
                  Add garments
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {selectedService.name} · {formatRupees(selectedService.price)} per {selectedService.unit}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close garment selection"
                onClick={() => setSelectedService(null)}
                className="grid size-10 shrink-0 place-items-center rounded-full bg-muted"
              >
                <X className="size-5" />
              </button>
            </div>
            {selectedService.unit === "kg" ? (
              <p className="mt-3 rounded-xl bg-secondary-soft px-3 py-2 text-xs text-foreground/75">
                Enter the combined weight for each selected garment type. Price is based on weight.
              </p>
            ) : null}
            <div className="mt-4 space-y-2 overflow-y-auto pr-1">
              {garments.map((garment) => {
                const quantity = garmentQuantities[garment] || 0;

                return (
                  <div key={garment} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-muted p-3">
                    <span className="min-w-24 font-semibold">{garment}</span>
                    <div className="flex flex-wrap items-center justify-end gap-3">
                      {selectedService.unit === "kg" && quantity > 0 ? (
                        <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          Weight
                          <input
                            aria-label={`Weight in kg for ${garment}`}
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={garmentWeights[garment] || ""}
                            onChange={(event) => setGarmentWeights((current) => ({ ...current, [garment]: event.target.value }))}
                            placeholder="0.0"
                            className="h-9 w-20 rounded-xl bg-card px-2 text-right text-sm outline-none"
                          />
                          kg
                        </label>
                      ) : null}
                      <div className="flex h-10 items-center rounded-full bg-card">
                        <button
                          type="button"
                          aria-label={`Remove one ${garment}`}
                          onClick={() => changeGarmentQuantity(garment, -1)}
                          className="grid size-10 place-items-center rounded-full"
                        >
                          <Minus className="size-4" />
                        </button>
                        <span className="min-w-6 text-center font-bold" aria-live="polite">{quantity}</span>
                        <button
                          type="button"
                          aria-label={`Add one ${garment}`}
                          onClick={() => changeGarmentQuantity(garment, 1)}
                          className="grid size-10 place-items-center rounded-full"
                        >
                          <Plus className="size-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {selectionError ? (
              <p role="alert" className="mt-3 text-sm font-semibold text-destructive">
                {selectionError}
              </p>
            ) : null}
            <button
              type="button"
              onClick={addSelectedGarments}
              className="mt-4 h-12 shrink-0 rounded-full bg-primary font-bold text-primary-foreground"
            >
              Add to order
            </button>
          </section>
        </div>
      ) : null}
    </form>
  );
}

function ServiceCard({ service, selectedCount, tinted, onSelect }) {
  const Icon = service.icon;
  const selected = selectedCount > 0;
  const tone = selected
    ? "bg-primary"
    : tinted
      ? "bg-secondary-soft"
      : "bg-card";
  return (
    <article
      className={`flex min-h-44 min-w-0 flex-col rounded-[1.75rem] p-4 transition-colors ${tone}`}
    >
      <span
        className={`grid size-12 place-items-center rounded-2xl ${selected ? "bg-ink text-ink-foreground" : tinted ? "bg-card" : "bg-secondary-soft"}`}
      >
        <Icon className="size-6" strokeWidth={1.8} />
      </span>
      <h3 className="mt-auto pt-4 text-base leading-tight font-bold">
        {service.name}
      </h3>
      <div className="mt-1.5 flex min-h-9 items-center justify-between gap-2">
        <p className="text-[13px] text-foreground/70">
          {formatRupees(service.price)} / {service.unit}
          {selected ? <span className="ml-1">· {selectedCount} pcs</span> : null}
        </p>
        <button
          type="button"
          aria-label={`Add garments for ${service.name}`}
          onClick={onSelect}
          className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-ink-foreground transition-transform active:scale-90"
        >
          <Plus className="size-4" strokeWidth={2.4} />
        </button>
      </div>
    </article>
  );
}
