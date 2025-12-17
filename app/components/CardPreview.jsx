"use client"

export default function CardPreview({ card }) {
  return (
    <div className="flex items-center justify-center">
      <div
        className="w-80 h-96 rounded-xl flex items-center justify-center text-center"
        style={{
          backgroundImage: card.bgImage
            ? `url(${card.bgImage})`
            : "linear-gradient(#fbcfe8,#f472b6)",
          backgroundSize: "cover",
        }}
      >
        <div className="bg-black/40 text-white p-4 rounded">
          <div className="text-3xl">{card.icon}</div>
          <h2 className="text-xl font-bold">{card.title}</h2>
          <p>{card.name}</p>
          <p>{card.date}</p>
          <p>{card.venue}</p>
        </div>
      </div>
    </div>
  )
}
