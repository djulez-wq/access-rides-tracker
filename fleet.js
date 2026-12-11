function safeVehicleImage(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return "";
    if (url.username || url.password) return "";
    if (url.origin !== "https://djulez-wq.github.io") return "";
    if (!url.pathname.startsWith("/access-rides-tracker/images/")) return "";
    return url.href;
  } catch {
    return "";
  }
}

const rentalFleet = [];

async function refreshRentalFleet() {
  const response = await fetch(
    "https://access-rides-default-rtdb.firebaseio.com/publicRentalFleet.json",
    { cache: "no-store",
    signal: AbortSignal.timeout(10000) }
  );

  if (!response.ok) {
    throw new Error("Unable to load vehicle inventory");
  }

  const data = await response.json();

  const vehicles = Object.entries(data || {})
    .filter(([id, v]) =>
      v && typeof v.name === "string" &&
      Number.isFinite(v.dailyRate) &&
      v.dailyRate > 0 &&
      ["Small Car", "Sedan", "SUV",
       "Premium SUV / 4x4"].includes(v.category)
    )
    .map(([id, v]) => ({
      id,
      category: v.category,
      model: v.name,
      rate: v.dailyRate,
      image: safeVehicleImage(v.image),
      availability: v.status === "Available"
        ? "available" : "unavailable"
    }));

  rentalFleet.splice(0, rentalFleet.length, ...vehicles);
}
