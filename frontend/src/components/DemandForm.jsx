
import { useState } from "react";
import { useTranslation } from "react-i18next";

export default function DemandForm({ onDemandAdded }) {
  const { t } = useTranslation();

  const ngo = JSON.parse(localStorage.getItem("ngo"));

  const [form, setForm] = useState({
    ngo_id: ngo?.ngo_id || "",
    item_name: "",
    quantity: "",
    condition: "New",
    priority: "High",
    timeline: "Within a week",
    expiry_date: "",
  });

  const [saving, setSaving] = useState(false);

  // =====================================================
  // CALCULATE EXPIRY DATE FROM TIMELINE
  // =====================================================

  const calculateExpiryDate = (timeline) => {
    const date = new Date();

    switch (timeline) {
      case "Within a day":
        date.setDate(date.getDate() + 1);
        break;

      case "Within a week":
        date.setDate(date.getDate() + 7);
        break;

      case "Within a month":
        date.setDate(date.getDate() + 30);
        break;

      case "Within 3 months":
        date.setDate(date.getDate() + 90);
        break;

      default:
        date.setDate(date.getDate() + 7);
    }

    return date.toISOString().split("T")[0];
  };

  // =====================================================
  // HANDLE INPUT
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "timeline") {
      setForm((previous) => ({
        ...previous,
        timeline: value,
        expiry_date: calculateExpiryDate(value),
      }));

      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =====================================================
  // SAVE DEMAND
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!ngo?.ngo_id) {
      alert("NGO information not found. Please login again.");
      return;
    }

    if (!form.item_name.trim()) {
      alert("Please enter an item name.");
      return;
    }

    if (!form.quantity || Number(form.quantity) <= 0) {
      alert("Please enter a valid quantity.");
      return;
    }

    try {
      setSaving(true);

      const expiryDate =
        form.expiry_date ||
        calculateExpiryDate(form.timeline);

      const demandPayload = {
        ngo_id: Number(ngo.ngo_id),
        item_name: form.item_name.trim(),
        quantity: Number(form.quantity),
        condition: form.condition,
        priority: form.priority,
        timeline: form.timeline,
        expiry_date: expiryDate,
      };

      console.log(
        "Creating NGO demand:",
        demandPayload
      );

      const response = await fetch(
        "http://127.0.0.1:8000/demand/add",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(demandPayload),
        }
      );

      const responseText = await response.text();

      let result = null;

      try {
        result = responseText
          ? JSON.parse(responseText)
          : null;
      } catch {
        result = null;
      }

      if (!response.ok) {
        console.error(
          "Save demand failed:",
          response.status,
          responseText
        );

        const backendMessage =
          result?.detail
            ? Array.isArray(result.detail)
              ? result.detail
                  .map(
                    (item) =>
                      item.msg ||
                      "Invalid demand data"
                  )
                  .join("\n")
              : result.detail
            : result?.message;

        alert(
          backendMessage ||
            t("demandSaveFailed")
        );

        return;
      }

      console.log(
        "Demand created successfully:",
        result
      );

      alert(
        t("demandAddedSuccess")
      );

      // Reset form
      setForm({
        ngo_id: ngo?.ngo_id || "",
        item_name: "",
        quantity: "",
        condition: "New",
        priority: "High",
        timeline: "Within a week",
        expiry_date: calculateExpiryDate(
          "Within a week"
        ),
      });

      if (onDemandAdded) {
        onDemandAdded();
      }
    } catch (error) {
      console.error(
        "Save demand error:",
        error
      );

      alert(
        t("serverError")
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-5 text-green-700">
        {t("addNewDemand")}
      </h2>

      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        {/* ITEM NAME */}

        <input
          type="text"
          name="item_name"
          placeholder={t("itemName")}
          value={form.item_name}
          onChange={handleChange}
          className="w-full border rounded-lg p-3"
          required
        />

        {/* QUANTITY */}

        <input
          type="number"
          name="quantity"
          placeholder={t("quantity")}
          value={form.quantity}
          onChange={handleChange}
          className="w-full border rounded-lg p-3"
          min="1"
          required
        />

        {/* CONDITION */}

        <select
          name="condition"
          value={form.condition}
          onChange={handleChange}
          className="w-full border rounded-lg p-3"
        >
          <option value="New">
            New
          </option>

          <option value="Good">
            Good
          </option>

          <option value="Used">
            Used
          </option>
        </select>

        {/* PRIORITY */}

        <select
          name="priority"
          value={form.priority}
          onChange={handleChange}
          className="w-full border rounded-lg p-3"
        >
          <option value="Urgent">
            Urgent
          </option>

          <option value="High">
            {t("high")}
          </option>

          <option value="Medium">
            {t("medium")}
          </option>

          <option value="Low">
            {t("low")}
          </option>
        </select>

        {/* TIMELINE */}

        <select
          name="timeline"
          value={form.timeline}
          onChange={handleChange}
          className="w-full border rounded-lg p-3"
        >
          <option value="Within a day">
            Within a day
          </option>

          <option value="Within a week">
            Within a week
          </option>

          <option value="Within a month">
            Within a month
          </option>

          <option value="Within 3 months">
            Within 3 months
          </option>
        </select>

        {/* EXPIRY DATE */}

        <div>
          <label className="block text-sm font-semibold text-gray-600 mb-1">
            Expiry Date
          </label>

          <input
            type="date"
            name="expiry_date"
            value={form.expiry_date}
            onChange={handleChange}
            className="w-full border rounded-lg p-3 bg-gray-50"
            required
          />
        </div>

        {/* SAVE */}

        <button
          type="submit"
          disabled={saving}
          className={`w-full text-white py-3 rounded-lg font-semibold ${
            saving
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700"
          }`}
        >
          {saving
            ? "Saving Demand..."
            : t("saveDemand")}
        </button>
      </form>
    </div>
  );
}

