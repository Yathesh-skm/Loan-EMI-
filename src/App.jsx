
import React, { useMemo, useState } from "react";
import "./style.css";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

function calculateEMI(principal, annualRate, months) {
  const monthlyRate = annualRate / 12 / 100;

  if (monthlyRate === 0) return principal / months;

  const factor = Math.pow(1 + monthlyRate, months);

  return (
    (principal * monthlyRate * factor) /
    (factor - 1)
  );
}

function Field({
  label,
  value,
  onChange,
  suffix,
  min,
  max,
  step,
  rangeMin,
  rangeMax,
  rangeStep,
  error,
}) {
  const numericValue = Number(value);

  const rangeValue = Number.isFinite(numericValue)
    ? Math.min(rangeMax, Math.max(rangeMin, numericValue))
    : rangeMin;

  return (
    <div className="field">
      <div className="field-heading">
        <label>{label}</label>

        <div className="input-wrap">
          {suffix === "₹" && <span>₹</span>}

          <input
            type="number"
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={(e) => onChange(e.target.value)}
          />

          {suffix !== "₹" && (
            <span>{suffix}</span>
          )}
        </div>
      </div>

      <input
        className="range"
        type="range"
        min={rangeMin}
        max={rangeMax}
        step={rangeStep}
        value={rangeValue}
        onChange={(e) => onChange(e.target.value)}
      />

      <div className="range-labels">
        <span>
          {suffix === "₹"
            ? "₹" + Number(rangeMin).toLocaleString("en-IN")
            : `${rangeMin}${suffix}`}
        </span>

        <span>
          {suffix === "₹"
            ? "₹" + Number(rangeMax).toLocaleString("en-IN")
            : `${rangeMax}${suffix}`}
        </span>
      </div>

      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export default function App() {
  const [amount, setAmount] = useState("500000");
  const [rate, setRate] = useState("10");
  const [tenure, setTenure] = useState("5");

  const errors = useMemo(() => {
    const result = {};

    const p = Number(amount);
    const r = Number(rate);
    const t = Number(tenure);

    if (
      amount.trim() === "" ||
      !Number.isFinite(p) ||
      p <= 0
    ) {
      result.amount = "Enter a valid loan amount.";
    } else if (p > 1000000000) {
      result.amount = "Maximum loan amount is ₹100 crore.";
    }

    if (
      rate.trim() === "" ||
      !Number.isFinite(r) ||
      r < 0 ||
      r > 100
    ) {
      result.rate = "Interest rate must be between 0% and 100%.";
    }

    if (
      tenure.trim() === "" ||
      !Number.isFinite(t) ||
      t <= 0 ||
      t > 30
    ) {
      result.tenure = "Tenure must be greater than 0 and up to 30 years.";
    }

    return result;
  }, [amount, rate, tenure]);

  const result = useMemo(() => {
    if (Object.keys(errors).length > 0) return null;

    const principal = Number(amount);
    const months = Math.round(Number(tenure) * 12);

    const emi = calculateEMI(
      principal,
      Number(rate),
      months
    );

    const totalPayment = emi * months;
    const totalInterest = totalPayment - principal;

    return {
      emi,
      principal,
      totalPayment,
      totalInterest,
      months,
      principalPercent: (principal / totalPayment) * 100,
      interestPercent: (totalInterest / totalPayment) * 100,
    };
  }, [amount, rate, tenure, errors]);

  const reset = () => {
    setAmount("500000");
    setRate("10");
    setTenure("5");
  };

  return (
    <main className="app-shell">

      <nav className="topbar">
        <a className="brand" href="#">
          <span className="brand-mark">L</span>
          <span>Loan EMI  <span className="brand-dot">.</span></span>
        </a>

      </nav>

      <section className="intro">
        <div className="intro-copy">
          <span className="kicker">
            PLAN SMARTER. BORROW BETTER.
          </span>

          <h1>
            Your loan, <em>made clear.</em>
          </h1>

          <p>
            Understand your monthly payment, total interest
            and overall repayment before making a decision.
          </p>
        </div>

        <div className="intro-art">
          <div className="art-orbit"></div>

          <div className="art-card">
            <span>MONTHLY PAYMENT</span>
            <strong>₹10,624</strong>
            <div className="art-line">
              <span></span>
            </div>
            <small>Plan with confidence</small>
          </div>
        </div>
      </section>

      <section className="workspace">

        <div className="calculator-panel">
          <div className="panel-heading">
            <div>
              <span className="section-kicker">
                LOAN DETAILS
              </span>

              <h2>Let's calculate it</h2>

              
            </div>

            <span className="step-badge">01 / 01</span>
          </div>

          <div className="fields">

            <Field
              label="Loan amount"
              value={amount}
              onChange={setAmount}
              suffix="₹"
              min="1"
              max="1000000000"
              step="1000"
              rangeMin={50000}
              rangeMax={5000000}
              rangeStep={10000}
              error={errors.amount}
            />

            <Field
              label="Interest rate"
              value={rate}
              onChange={setRate}
              suffix="% p.a."
              min="0"
              max="100"
              step="0.1"
              rangeMin={0}
              rangeMax={30}
              rangeStep={0.1}
              error={errors.rate}
            />

            <Field
              label="Loan tenure"
              value={tenure}
              onChange={setTenure}
              suffix="Years"
              min="0.1"
              max="30"
              step="0.5"
              rangeMin={1}
              rangeMax={30}
              rangeStep={0.5}
              error={errors.tenure}
            />

          </div>

          <button
            className="reset-button"
            type="button"
            onClick={reset}
          >
            ↺ Reset calculator
          </button>
        </div>

        <aside className="result-panel">

          <div className="result-topline">
            <span className="section-kicker light">
              YOUR ESTIMATED EMI
            </span>

            <span className="live-pill">
              <span></span> LIVE
            </span>
          </div>

          <div className="emi-value">
            {result ? money(result.emi) : "—"}
          </div>

          <p className="per-month">per month</p>

          <div className="result-divider"></div>

          <div className="breakdown-title">
            <h3>Repayment breakdown</h3>
            <span>Overview</span>
          </div>

          <div className="breakdown-bar">
            <span
              className="principal-bar"
              style={{
                width: `${result?.principalPercent || 0}%`,
              }}
            ></span>

            <span
              className="interest-bar"
              style={{
                width: `${result?.interestPercent || 0}%`,
              }}
            ></span>
          </div>

          <div className="legend">
            <span>
              <i className="legend-principal"></i>
              Loan amount
            </span>

            <strong>
              {result
                ? `${result.principalPercent.toFixed(1)}%`
                : "—"}
            </strong>
          </div>

          <div className="legend">
            <span>
              <i className="legend-interest"></i>
              Total interest
            </span>

            <strong>
              {result
                ? `${result.interestPercent.toFixed(1)}%`
                : "—"}
            </strong>
          </div>

          <div className="summary-cards">
            <div className="summary-card">
              <span>Total interest</span>

              <strong>
                {result ? money(result.totalInterest) : "—"}
              </strong>
            </div>

            <div className="summary-card total-card">
              <span>Total repayment</span>

              <strong>
                {result ? money(result.totalPayment) : "—"}
              </strong>
            </div>
          </div>

          <p className="result-footnote">
            {result
              ? `${result.months} monthly payments · ${Number(rate).toFixed(2)}% annual interest`
              : "Correct the highlighted details to view your estimate."}
          </p>

        </aside>
      </section>

      <footer className="page-footer">
        <span>Yathesh V <span className="brand-dot">.</span></span>

        
      </footer>

    </main>
  );
}
