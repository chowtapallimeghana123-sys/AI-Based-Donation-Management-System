import { useEffect, useState } from "react";

export default function PackagingChecklist({ itemName }) {

  const [checklist, setChecklist] = useState([]);

  useEffect(() => {

    if (!itemName) return;

    fetch(
      `http://127.0.0.1:8000/packaging/${encodeURIComponent(itemName)}`
    )
      .then(res => res.json())
      .then(data => {
        setChecklist(data.checklist || []);
      })
      .catch(console.error);

  }, [itemName]);

  if (!itemName) return null;

  return (
    <div className="bg-blue-50 rounded-xl p-5 mt-6 border">

      <h2 className="text-xl font-bold text-blue-700 mb-4">
        📦 Packaging Checklist
      </h2>

      <ul className="list-disc ml-6 space-y-2">

        {checklist.map((step, index) => (

          <li key={index}>
            {step}
          </li>

        ))}

      </ul>

    </div>
  );

}