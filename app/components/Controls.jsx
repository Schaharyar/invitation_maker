"use client"

export default function Controls({ card, setCard }) {
  const update = (key, value) =>
    setCard({ ...card, [key]: value })

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Invitation Builder</h1>

      <input className="border p-2 w-full"
        value={card.title}
        onChange={e => update("title", e.target.value)}
        placeholder="Event title"
      />

      <input className="border p-2 w-full"
        value={card.name}
        onChange={e => update("name", e.target.value)}
        placeholder="Name"
      />

      <input className="border p-2 w-full"
        value={card.date}
        onChange={e => update("date", e.target.value)}
        placeholder="Date & time"
      />

      <input className="border p-2 w-full"
        value={card.venue}
        onChange={e => update("venue", e.target.value)}
        placeholder="Venue"
      />

      {/* Icons */}
      <div className="flex gap-2">
        {["🎉","🎂","💍","🎈"].map(icon => (
          <button
            key={icon}
            onClick={() => update("icon", icon)}
            className="text-xl border p-2 rounded"
          >
            {icon}
          </button>
        ))}
      </div>

      {/* Image Upload */}
      <input
        type="file"
        accept="image/*"
        onChange={e =>
          update("bgImage", URL.createObjectURL(e.target.files[0]))
        }
      />
    </div>
  )
}
