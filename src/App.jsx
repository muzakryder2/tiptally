import { useState } from "react";

const PEOPLE = [2, 3, 4, 5];
const TIPS = [5, 10, 15, 20];
const MAX_PEOPLE = 50;
const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});
const money = (cents) => usd.format(cents / 100);
const toCents = (value) => Math.round(Number(value || 0) * 100);

const fieldClass =
  "mt-1 block w-full rounded-lg border-2 border-teal/30 bg-white p-2.5 text-base font-normal focus:border-teal focus:outline-none";

function MoneyInput({ label, value, onChange }) {
  return (
    <label className="block text-sm font-semibold text-teal-dark">
      {label}
      <input
        className={fieldClass}
        type="number"
        min="0"
        step="0.01"
        inputMode="decimal"
        placeholder="0.00"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function RadioGroup({
  legend,
  name,
  options,
  suffix = "",
  choice,
  onChoice,
  custom,
  onCustom,
  customLabel,
  inputProps,
  error,
}) {
  return (
    <fieldset className="mt-5">
      <legend className="mb-2 font-semibold text-teal-dark">{legend}</legend>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {[...options, "custom"].map((value) => (
          <label
            key={value}
            className={`cursor-pointer ${value === "custom" ? "col-span-2 sm:col-span-1" : ""}`}
          >
            <input
              className="peer sr-only"
              type="radio"
              name={name}
              value={value}
              checked={choice === value}
              onChange={() => onChoice(value)}
            />
            <span className="block rounded-lg border-2 border-teal px-2 py-3 text-center sm:py-2 hover:bg-teal/10 peer-checked:bg-teal-dark peer-checked:border-teal-dark peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-coral">
              {value === "custom" ? "Custom" : `${value}${suffix}`}
            </span>
          </label>
        ))}
      </div>
      {choice === "custom" && (
        <input
          className={fieldClass}
          type="number"
          aria-label={customLabel}
          placeholder={customLabel}
          value={custom}
          onChange={(e) => onCustom(e.target.value)}
          autoFocus
          {...inputProps}
        />
      )}
      {error && (
        <p className="mt-1 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export const App = () => {
  const [subtotal, setSubtotal] = useState("");
  const [tax, setTax] = useState("");
  const [people, setPeople] = useState(2);
  const [customPeople, setCustomPeople] = useState("");
  const [tip, setTip] = useState(15);
  const [customTip, setCustomTip] = useState("");
  const [items, setItems] = useState([]); // each person's own subtotal

  const requested = people === "custom" ? Number(customPeople) : people;
  const validCount =
    Number.isInteger(requested) && requested >= 1 && requested <= MAX_PEOPLE;
  const count = validCount ? requested : 0;
  const percent = tip === "custom" ? Math.max(Number(customTip), 0) : tip;

  const subtotalCents = toCents(subtotal);
  const taxCents = toCents(tax);
  const totalCents = subtotalCents + taxCents;
  const filled = subtotal !== "" && tax !== "";
  const ready = filled && subtotalCents > 0 && taxCents >= 0;
  const taxRate = ready ? taxCents / subtotalCents : 0;

  // Split by running total, so rounding never leaves a stray penny:
  // once the subtotals add up, the tax and tip shares add up exactly too.
  let running = 0;
  let remaining = subtotalCents;
  const shares = Array.from({ length: count }, (_, i) => {
    const own = Math.max(toCents(items[i]), 0);
    const before = running;
    running += own;
    const portion = (rate) =>
      Math.round(running * rate) - Math.round(before * rate);
    const ownTax = portion(taxRate);
    const ownTip = portion(percent / 100);
    remaining -= own;
    return { own, tax: ownTax, tip: ownTip };
  });

  const setItem = (index, value) =>
    setItems((previous) => {
      const next = [...previous];
      next[index] = value;
      return next;
    });

  const status = !ready
    ? {
        text: "—",
        label: "Subtotal left to cover",
        color: "bg-teal-soft text-teal-dark",
      }
    : remaining === 0 && count > 0
      ? {
          text: money(0),
          label: "All covered",
          color: "bg-teal-dark text-white",
        }
      : remaining < 0
        ? {
            text: money(-remaining),
            label: "Over by",
            color: "bg-coral text-ink",
          }
        : {
            text: money(remaining),
            label: "Subtotal left to cover",
            color: "bg-coral-soft text-ink",
          };

  return (
    <main className="mx-auto min-h-dvh w-full max-w-md bg-white p-4 sm:my-8 sm:min-h-0 sm:rounded-2xl sm:p-6 text-left text-ink shadow-xl ring-1 ring-teal/15">
      <h1 className="mb-5 text-center text-3xl font-bold">
        <span className="text-teal">Tip</span>
        <span className="text-coral">Tally</span>
      </h1>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <MoneyInput label="Subtotal" value={subtotal} onChange={setSubtotal} />
        <MoneyInput label="Tax" value={tax} onChange={setTax} />
      </div>
      <div className="mt-3 flex items-center justify-between rounded-lg bg-teal-soft px-3 py-2 font-semibold text-teal-dark">
        <span>Total</span>
        <output className="text-xl">{money(totalCents)}</output>
      </div>
      {ready && (
        <p className="mt-2 text-sm text-teal-dark">
          Tax rate: {(taxRate * 100).toFixed(3)}%
        </p>
      )}

      <RadioGroup
        legend="Number of people"
        name="people"
        options={PEOPLE}
        choice={people}
        onChoice={setPeople}
        custom={customPeople}
        onCustom={setCustomPeople}
        customLabel="How many people?"
        inputProps={{ min: 1, max: MAX_PEOPLE, step: 1, inputMode: "numeric" }}
        error={
          people === "custom" && customPeople !== "" && !validCount
            ? `Enter a whole number from 1 to ${MAX_PEOPLE}.`
            : ""
        }
      />

      <RadioGroup
        legend="Tip amount"
        name="tip"
        options={TIPS}
        suffix="%"
        choice={tip}
        onChoice={setTip}
        custom={customTip}
        onCustom={setCustomTip}
        customLabel="Tip percentage"
        inputProps={{ min: 0, step: "any", inputMode: "decimal" }}
        error={
          tip === "custom" && Number(customTip) < 0
            ? "Tip can't be negative."
            : ""
        }
      />

      <div className="mt-5 space-y-3">
        {shares.map((person, i) => (
          <section
            key={i}
            className="rounded-xl border-l-4 border-teal bg-teal/5 p-4 even:border-coral even:bg-coral/5"
          >
            <MoneyInput
              label={`Person ${i + 1}: items subtotal`}
              value={items[i] ?? ""}
              onChange={(value) => setItem(i, value)}
            />
            {ready && (
              <dl className="mt-3 grid grid-cols-[1fr_auto] gap-y-1 text-sm">
                <dt>Tax</dt>
                <dd className="text-right">{money(person.tax)}</dd>
                <dt>Subtotal + tax</dt>
                <dd className="text-right">{money(person.own + person.tax)}</dd>
                <dt>Tip</dt>
                <dd className="text-right">{money(person.tip)}</dd>
                <dt className="text-base font-semibold">Pays</dt>
                <dd className="text-right text-base font-semibold text-teal-dark">
                  {money(person.own + person.tax + person.tip)}
                </dd>
              </dl>
            )}
          </section>
        ))}
      </div>

      <div
        className={`sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] mt-4 flex flex-wrap items-center justify-between gap-x-3 rounded-xl p-4 ${status.color}`}
        aria-live="polite"
      >
        <span className="font-semibold">{status.label}</span>
        <span className="text-2xl font-bold">{status.text}</span>
      </div>
    </main>
  );
};
