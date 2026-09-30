import React from "react";

function NGORecommendation({ items }) {

  if (!items || items.length === 0) return null;

  const names = items.map((item) => item.name.toLowerCase());

  let ngo = {
    name: "Hope Foundation",
    icon: "🤝",
    description:
      "Accepts Clothes, Books, Electronics and Household Items.",
  };

  if (
    names.some((item) =>
      ["book", "books", "notebook"].includes(item)
    )
  ) {
    ngo = {
      name: "Education For All",
      icon: "📚",
      description:
        "Supports underprivileged students with books and study materials.",
    };
  } else if (
    names.some((item) =>
      ["laptop", "mouse", "joystick", "handphone"].includes(item)
    )
  ) {
    ngo = {
      name: "Digital Future NGO",
      icon: "💻",
      description:
        "Provides electronic devices to students and schools.",
    };
  } else if (
    names.some((item) =>
      ["banana", "apple"].includes(item)
    )
  ) {
    ngo = {
      name: "Food Bank India",
      icon: "🍎",
      description:
        "Distributes food donations to families in need.",
    };
  }

  return (
    <div className="ngo-card">

      <h2>Recommended NGO</h2>

      <div className="ngo-content">

        <div className="ngo-icon">
          {ngo.icon}
        </div>

        <div>

          <h3>{ngo.name}</h3>

          <p>{ngo.description}</p>

        </div>

      </div>

    </div>
  );
}

export default NGORecommendation;